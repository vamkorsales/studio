'use server';

/**
 * @fileOverview Calculates cryptocurrency mining profitability using real-time market data.
 *
 * - calculateMiningProfit - A function that handles the mining profitability calculation.
 * - MiningCalculatorInput - The input type for the calculateMiningProfit function.
 * - MiningCalculatorOutput - The return type for the calculateMiningProfit function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { cryptoCurrencies } from '@/lib/data';

const MiningCalculatorInputSchema = z.object({
  hashRate: z.number().describe('The hash rate of the mining hardware in MH/s.'),
  crypto: z.string().describe('The cryptocurrency to calculate profitability for (e.g., bitcoin).'),
  powerConsumption: z.number().describe('The power consumption of the mining hardware in Watts.'),
  electricityCost: z.number().describe('The cost of electricity in $/kWh.'),
});
export type MiningCalculatorInput = z.infer<typeof MiningCalculatorInputSchema>;

const MiningCalculatorOutputSchema = z.object({
  dailyProfit: z.number().describe('The estimated daily profit in USD.'),
});
export type MiningCalculatorOutput = z.infer<typeof MiningCalculatorOutputSchema>;

export async function calculateMiningProfit(input: MiningCalculatorInput): Promise<MiningCalculatorOutput> {
  return miningCalculatorFlow(input);
}

const miningCalculatorFlow = ai.defineFlow(
  {
    name: 'miningCalculatorFlow',
    inputSchema: MiningCalculatorInputSchema,
    outputSchema: MiningCalculatorOutputSchema,
  },
  async (input) => {
    const { hashRate, crypto, powerConsumption, electricityCost } = input;
    
    const coinInfo = cryptoCurrencies.find(c => c.value === crypto);

    if (!coinInfo?.difficulty || !coinInfo?.blockReward) {
        throw new Error(`Mining data not available for ${crypto}`);
    }

    const apiUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${crypto}&vs_currencies=usd`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch crypto price: ${response.statusText}`);
      }
      const data = await response.json();
      
      const priceUsd = data[crypto]?.usd;
      if (typeof priceUsd !== 'number') {
        throw new Error(`Price data not found for ${crypto}`);
      }
      
      const { difficulty, blockReward } = coinInfo;
      const secondsInDay = 86400;
      
      // Convert user hash rate from MH/s to H/s
      const userHashRate = hashRate * 1_000_000;

      // Calculate the number of blocks found per day
      const blocksPerDay = (userHashRate * secondsInDay) / (difficulty * 2**32);
      
      // Calculate daily revenue in USD
      const dailyRevenueUSD = blocksPerDay * blockReward * priceUsd;

      // Calculate daily electricity cost
      const dailyPowerCostUSD = (powerConsumption / 1000) * 24 * electricityCost;

      const dailyProfit = dailyRevenueUSD - dailyPowerCostUSD;

      return { dailyProfit };
    } catch (error) {
      console.error('Error in mining calculation flow:', error);
      throw new Error('Failed to perform mining profitability calculation.');
    }
  }
);
