'use server';

/**
 * @fileOverview Converts cryptocurrency to fiat currency using real-time market data.
 *
 * - convertCrypto - A function that handles the currency conversion.
 * - CryptoConverterInput - The input type for the convertCrypto function.
 * - CryptoConverterOutput - The return type for the convertCrypto function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CryptoConverterInputSchema = z.object({
  amount: z.number().describe('The amount of cryptocurrency to convert.'),
  from: z.string().describe('The cryptocurrency to convert from (e.g., bitcoin).'),
  to: z.string().describe('The fiat currency to convert to (e.g., usd).'),
});
export type CryptoConverterInput = z.infer<typeof CryptoConverterInputSchema>;

const CryptoConverterOutputSchema = z.object({
  convertedAmount: z.number().describe('The converted amount in the target fiat currency.'),
});
export type CryptoConverterOutput = z.infer<typeof CryptoConverterOutputSchema>;

export async function convertCrypto(input: CryptoConverterInput): Promise<CryptoConverterOutput> {
  return cryptoConverterFlow(input);
}

const cryptoConverterFlow = ai.defineFlow(
  {
    name: 'cryptoConverterFlow',
    inputSchema: CryptoConverterInputSchema,
    outputSchema: CryptoConverterOutputSchema,
  },
  async (input) => {
    const { amount, from, to } = input;
    const apiUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${from}&vs_currencies=${to}`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch crypto price: ${response.statusText}`);
      }
      const data = await response.json();
      
      const rate = data[from]?.[to];
      if (typeof rate !== 'number') {
        throw new Error(`Conversion rate not found for ${from} to ${to}`);
      }
      
      const convertedAmount = amount * rate;
      
      return { convertedAmount };
    } catch (error) {
      console.error('Error in crypto conversion flow:', error);
      throw new Error('Failed to perform currency conversion.');
    }
  }
);
