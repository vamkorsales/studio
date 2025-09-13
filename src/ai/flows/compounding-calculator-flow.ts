'use server';

/**
 * @fileOverview Calculates the future value of an investment with compounding interest.
 *
 * - calculateCompounding - A function that handles the compounding calculation.
 * - CompoundingCalculatorInput - The input type for the calculateCompounding function.
 * - CompoundingCalculatorOutput - The return type for the calculateCompounding function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CompoundingCalculatorInputSchema = z.object({
  principalAmount: z.number().describe('The initial amount of the investment.'),
  apy: z.number().describe('The Annual Percentage Yield (APY) as a percentage.'),
  compoundingFrequency: z.enum(['daily', 'weekly', 'monthly', 'annually']).describe('How often the interest is compounded.'),
  investmentPeriodYears: z.number().describe('The total number of years for the investment.'),
});
export type CompoundingCalculatorInput = z.infer<typeof CompoundingCalculatorInputSchema>;

const CompoundingCalculatorOutputSchema = z.object({
  futureValue: z.number().describe('The total value of the investment after the period.'),
  totalInterest: z.number().describe('The total interest earned over the period.'),
});
export type CompoundingCalculatorOutput = z.infer<typeof CompoundingCalculatorOutputSchema>;

export async function calculateCompounding(input: CompoundingCalculatorInput): Promise<CompoundingCalculatorOutput> {
  return compoundingCalculatorFlow(input);
}

const compoundingCalculatorFlow = ai.defineFlow(
  {
    name: 'compoundingCalculatorFlow',
    inputSchema: CompoundingCalculatorInputSchema,
    outputSchema: CompoundingCalculatorOutputSchema,
  },
  async (input) => {
    const { principalAmount, apy, compoundingFrequency, investmentPeriodYears } = input;

    const rate = apy / 100;
    let n = 0;
    switch (compoundingFrequency) {
      case 'daily':
        n = 365;
        break;
      case 'weekly':
        n = 52;
        break;
      case 'monthly':
        n = 12;
        break;
      case 'annually':
        n = 1;
        break;
    }

    // Formula: A = P(1 + r/n)^(nt)
    const futureValue = principalAmount * Math.pow(1 + rate / n, n * investmentPeriodYears);
    const totalInterest = futureValue - principalAmount;

    return {
      futureValue,
      totalInterest,
    };
  }
);
