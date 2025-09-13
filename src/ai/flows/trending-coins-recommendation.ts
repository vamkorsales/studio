// This is a server-side file.
'use server';

/**
 * @fileOverview Recommends trending cryptocurrencies to mine based on profitability and market data.
 *
 * - getTrendingCoins - A function that returns a list of trending cryptocurrencies to mine.
 * - TrendingCoinsOutput - The output type for the getTrendingCoins function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TrendingCoinsOutputSchema = z.object({
  coins: z.array(
    z.object({
      name: z.string().describe('The name of the cryptocurrency.'),
      ticker: z.string().describe('The ticker symbol of the cryptocurrency.'),
      profitabilityScore: z
        .number()
        .describe('A score indicating the profitability of mining this coin.'),
      marketCapRank: z
        .number()
        .describe('The market capitalization rank of the cryptocurrency.'),
    })
  ).describe('A list of trending cryptocurrencies to mine, with profitability scores and market data.'),
});
export type TrendingCoinsOutput = z.infer<typeof TrendingCoinsOutputSchema>;

export async function getTrendingCoins(): Promise<TrendingCoinsOutput> {
  return trendingCoinsFlow();
}

const trendingCoinsPrompt = ai.definePrompt({
  name: 'trendingCoinsPrompt',
  output: {schema: TrendingCoinsOutputSchema},
  prompt: `You are an AI cryptocurrency expert. Recommend a list of cryptocurrencies that are trending for mining based on current profitability metrics and market data. Include the name, ticker, profitability score, and market cap rank for each coin. Return a JSON array.`,
});

const trendingCoinsFlow = ai.defineFlow(
  {
    name: 'trendingCoinsFlow',
    outputSchema: TrendingCoinsOutputSchema,
  },
  async () => {
    const {output} = await trendingCoinsPrompt({});
    return output!;
  }
);
