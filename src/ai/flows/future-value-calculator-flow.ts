'use server';

/**
 * @fileOverview Calculates the potential future value of a cryptocurrency investment.
 *
 * - calculateFutureValue - A function that handles the future value calculation.
 * - FutureValueCalculatorInput - The input type for the calculateFutureValue function.
 * - FutureValueCalculatorOutput - The return type for the calculateFutureValue function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FutureValueCalculatorInputSchema = z.object({
  investmentAmount: z.number().describe('The amount of money invested in USD.'),
  currentPrice: z.number().describe('The current price of the cryptocurrency in USD.'),
  targetPrice: z.number().describe('The target future price of the cryptocurrency in USD.'),
});
export type FutureValueCalculatorInput = z.infer<typeof FutureValueCalculatorInputSchema>;

const FutureValueCalculatorOutputSchema = z.object({
  futureValue: z.number().describe('The total value of the investment at the target price.'),
  potentialProfit: z.number().describe('The potential profit from the investment.'),
  roiPercentage: z.number().describe('The Return on Investment as a percentage.'),
  coinsPurchased: z.number().describe('The amount of cryptocurrency coins purchased with the investment.'),
});
export type FutureValueCalculatorOutput = z.infer<typeof FutureValueCalculatorOutputSchema>;

export async function calculateFutureValue(input: FutureValueCalculatorInput): Promise<FutureValueCalculatorOutput> {
  return futureValueCalculatorFlow(input);
}

const futureValueCalculatorFlow = ai.defineFlow(
  {
    name: 'futureValueCalculatorFlow',
    inputSchema: FutureValueCalculatorInputSchema,
    outputSchema: FutureValueCalculatorOutputSchema,
  },
  async (input) => {
    const { investmentAmount, currentPrice, targetPrice } = input;

    if (currentPrice <= 0) {
      throw new Error("Current price must be greater than zero.");
    }
    
    const coinsPurchased = investmentAmount / currentPrice;
    const futureValue = coinsPurchased * targetPrice;
    const potentialProfit = futureValue - investmentAmount;
    const roiPercentage = (potentialProfit / investmentAmount) * 100;

    return {
      futureValue,
      potentialProfit,
      roiPercentage,
      coinsPurchased,
    };
  }
);
