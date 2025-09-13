'use server';

/**
 * @fileOverview Calculates capital gains or losses from crypto transactions.
 *
 * - calculateCapitalGains - A function that handles the capital gains calculation.
 * - CapitalGainsCalculatorInput - The input type for the calculateCapitalGains function.
 * - CapitalGainsCalculatorOutput - The return type for the calculateCapitalGains function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TransactionSchema = z.object({
  id: z.string(),
  type: z.enum(['buy', 'sell']),
  date: z.string(),
  amount: z.number(),
  price: z.number(),
});
type Transaction = z.infer<typeof TransactionSchema>;

const CapitalGainsCalculatorInputSchema = z.object({
  transactions: z.array(TransactionSchema),
  method: z.enum(['fifo', 'lifo', 'average']),
});
export type CapitalGainsCalculatorInput = z.infer<typeof CapitalGainsCalculatorInputSchema>;

const CapitalGainsCalculatorOutputSchema = z.object({
  totalGainOrLoss: z.number().describe('The total capital gain or loss in USD.'),
  totalProceeds: z.number().describe('The total proceeds from sales.'),
  totalCostBasis: z.number().describe('The total cost basis of the sold assets.'),
});
export type CapitalGainsCalculatorOutput = z.infer<typeof CapitalGainsCalculatorOutputSchema>;

export async function calculateCapitalGains(input: CapitalGainsCalculatorInput): Promise<CapitalGainsCalculatorOutput> {
  return capitalGainsCalculatorFlow(input);
}


const capitalGainsCalculatorFlow = ai.defineFlow(
  {
    name: 'capitalGainsCalculatorFlow',
    inputSchema: CapitalGainsCalculatorInputSchema,
    outputSchema: CapitalGainsCalculatorOutputSchema,
  },
  async ({ transactions, method }) => {
    let buys = transactions
      .filter((t) => t.type === 'buy')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(t => ({ ...t, remaining: t.amount }));

    const sells = transactions
      .filter((t) => t.type === 'sell')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let totalGainOrLoss = 0;
    let totalProceeds = 0;
    let totalCostBasis = 0;

    if (method === 'average') {
      let totalAmount = 0;
      let totalCost = 0;
      for (const buy of buys) {
        totalAmount += buy.amount;
        totalCost += buy.amount * buy.price;
      }
      const averageCost = totalAmount > 0 ? totalCost / totalAmount : 0;
      
      for (const sell of sells) {
        const costBasis = sell.amount * averageCost;
        const proceeds = sell.amount * sell.price;
        totalGainOrLoss += proceeds - costBasis;
        totalProceeds += proceeds;
        totalCostBasis += costBasis;
      }

    } else { // FIFO and LIFO
      for (const sell of sells) {
        let amountToSell = sell.amount;
        const proceeds = sell.amount * sell.price;
        let costBasisForSell = 0;

        const buyPool = method === 'lifo' ? buys.slice().reverse() : buys;

        for (const buy of buyPool) {
          if (amountToSell <= 0) break;
          if (buy.remaining > 0) {
            const amountToUse = Math.min(amountToSell, buy.remaining);
            costBasisForSell += amountToUse * buy.price;
            
            const originalBuy = buys.find(b => b.id === buy.id);
            if (originalBuy) {
              originalBuy.remaining -= amountToUse;
            }
            amountToSell -= amountToUse;
          }
        }
        totalGainOrLoss += proceeds - costBasisForSell;
        totalProceeds += proceeds;
        totalCostBasis += costBasisForSell;
      }
    }

    return { totalGainOrLoss, totalProceeds, totalCostBasis };
  }
);
