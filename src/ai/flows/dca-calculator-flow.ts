'use server';

/**
 * @fileOverview Calculates the outcome of a Dollar Cost Averaging (DCA) investment strategy.
 *
 * - calculateDca - A function that handles the DCA calculation.
 * - DcaCalculatorInput - The input type for the calculateDca function.
 * - DcaCalculatorOutput - The return type for the calculateDca function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { addDays, addWeeks, addMonths, format, isBefore, isEqual } from 'date-fns';

const DcaCalculatorInputSchema = z.object({
  investmentAmount: z.number().describe('The amount of money to invest at each interval.'),
  investmentFrequency: z.enum(['daily', 'weekly', 'monthly']).describe('The frequency of investments.'),
  crypto: z.string().describe('The cryptocurrency to invest in (e.g., bitcoin).'),
  startDate: z.string().describe('The start date of the investment period in YYYY-MM-DD format.'),
  endDate: z.string().describe('The end date of the investment period in YYYY-MM-DD format.'),
});
export type DcaCalculatorInput = z.infer<typeof DcaCalculatorInputSchema>;

const DcaCalculatorOutputSchema = z.object({
  totalInvested: z.number().describe('The total amount of money invested.'),
  totalCoins: z.number().describe('The total amount of cryptocurrency accumulated.'),
  currentValue: z.number().describe('The current market value of the accumulated cryptocurrency.'),
  averageCost: z.number().describe('The average cost per unit of the cryptocurrency.'),
  profitOrLoss: z.number().describe('The total profit or loss in USD.'),
  profitOrLossPercentage: z.number().describe('The total profit or loss as a percentage.'),
  numberOfInvestments: z.number().describe('The total number of investments made.'),
});
export type DcaCalculatorOutput = z.infer<typeof DcaCalculatorOutputSchema>;

export async function calculateDca(input: DcaCalculatorInput): Promise<DcaCalculatorOutput> {
  return dcaCalculatorFlow(input);
}

// Helper function to get the price for a specific date
async function getPriceOnDate(coinId: string, date: string): Promise<number | null> {
  // CoinGecko API requires date in dd-mm-yyyy format
  const formattedDate = format(new Date(date), 'dd-MM-yyyy');
  const url = `https://api.coingecko.com/api/v3/coins/${coinId}/history?date=${formattedDate}&localization=false`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Failed to fetch price for ${coinId} on ${date}: ${response.statusText}`);
      return null;
    }
    const data = await response.json();
    return data?.market_data?.current_price?.usd ?? null;
  } catch (error) {
    console.error(`Error fetching price for ${coinId} on ${date}:`, error);
    return null;
  }
}


const dcaCalculatorFlow = ai.defineFlow(
  {
    name: 'dcaCalculatorFlow',
    inputSchema: DcaCalculatorInputSchema,
    outputSchema: DcaCalculatorOutputSchema,
  },
  async (input) => {
    const { investmentAmount, investmentFrequency, crypto, startDate, endDate } = input;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // 1. Get current price for the crypto
    const priceApiUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${crypto}&vs_currencies=usd`;
    const priceResponse = await fetch(priceApiUrl);
    if (!priceResponse.ok) throw new Error(`Failed to fetch current price: ${priceResponse.statusText}`);
    const priceData = await priceResponse.json();
    const currentPrice = priceData[crypto]?.usd;
    if (typeof currentPrice !== 'number') throw new Error(`Current price data not found for ${crypto}`);

    let totalInvested = 0;
    let totalCoins = 0;
    let currentDate = start;
    let numberOfInvestments = 0;

    while (isBefore(currentDate, end) || isEqual(currentDate, end)) {
      const dateString = format(currentDate, 'yyyy-MM-dd');
      const priceForDate = await getPriceOnDate(crypto, dateString);

      if (priceForDate) {
        totalInvested += investmentAmount;
        totalCoins += investmentAmount / priceForDate;
        numberOfInvestments++;
      }

      switch (investmentFrequency) {
        case 'daily':
          currentDate = addDays(currentDate, 1);
          break;
        case 'weekly':
          currentDate = addWeeks(currentDate, 1);
          break;
        case 'monthly':
          currentDate = addMonths(currentDate, 1);
          break;
      }
    }
    
    if (totalInvested === 0) {
      throw new Error("No investments could be made. CoinGecko may not have historical data for the selected dates. Please try a different date range.");
    }

    const currentValue = totalCoins * currentPrice;
    const averageCost = totalInvested / totalCoins;
    const profitOrLoss = currentValue - totalInvested;
    const profitOrLossPercentage = (profitOrLoss / totalInvested) * 100;

    return {
      totalInvested,
      totalCoins,
      currentValue,
      averageCost,
      profitOrLoss,
      profitOrLossPercentage,
      numberOfInvestments,
    };
  }
);
