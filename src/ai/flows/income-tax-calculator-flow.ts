'use server';

/**
 * @fileOverview Calculates income tax on crypto earnings.
 *
 * - calculateIncomeTax - A function that handles the income tax calculation.
 * - IncomeTaxCalculatorInput - The input type for the calculateIncomeTax function.
 * - IncomeTaxCalculatorOutput - The return type for the calculateIncomeTax function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IncomeTaxCalculatorInputSchema = z.object({
  cryptoIncome: z.number().describe('The fair market value of crypto received as income in USD.'),
  taxRate: z.number().describe('The applicable income tax rate as a percentage.'),
});
export type IncomeTaxCalculatorInput = z.infer<typeof IncomeTaxCalculatorInputSchema>;

const IncomeTaxCalculatorOutputSchema = z.object({
  taxableIncome: z.number().describe('The total taxable income from crypto.'),
  estimatedTaxOwed: z.number().describe('The estimated income tax owed in USD.'),
});
export type IncomeTaxCalculatorOutput = z.infer<typeof IncomeTaxCalculatorOutputSchema>;

export async function calculateIncomeTax(input: IncomeTaxCalculatorInput): Promise<IncomeTaxCalculatorOutput> {
  return incomeTaxCalculatorFlow(input);
}

const incomeTaxCalculatorFlow = ai.defineFlow(
  {
    name: 'incomeTaxCalculatorFlow',
    inputSchema: IncomeTaxCalculatorInputSchema,
    outputSchema: IncomeTaxCalculatorOutputSchema,
  },
  async ({ cryptoIncome, taxRate }) => {
    if (taxRate < 0 || taxRate > 100) {
      throw new Error("Tax rate must be between 0 and 100.");
    }
    
    const estimatedTaxOwed = cryptoIncome * (taxRate / 100);

    return {
      taxableIncome: cryptoIncome,
      estimatedTaxOwed,
    };
  }
);
