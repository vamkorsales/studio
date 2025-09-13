import { z } from "zod";
import { addDays } from "date-fns";

export const converterSchema = z.object({
  amount: z.coerce.number().positive({ message: "Amount must be positive." }),
  from: z.string().min(1, { message: "Please select a cryptocurrency." }),
  to: z.string().min(1, { message: "Please select a fiat currency." }),
});

export type ConverterSchema = z.infer<typeof converterSchema>;

export const miningCalculatorSchema = z.object({
  hashRate: z.coerce
    .number()
    .positive({ message: "Hash rate must be positive." }),
  crypto: z.string().min(1, { message: "Please select a cryptocurrency." }),
  powerConsumption: z.coerce
    .number()
    .positive({ message: "Power consumption must be positive." }),
  electricityCost: z.coerce
    .number()
    .min(0, { message: "Electricity cost cannot be negative." }),
});

export type MiningCalculatorSchema = z.infer<typeof miningCalculatorSchema>;

export const dcaCalculatorSchema = z.object({
  investmentAmount: z.coerce.number().positive({ message: "Investment must be positive." }),
  investmentFrequency: z.enum(['daily', 'weekly', 'monthly']),
  crypto: z.string().min(1, { message: "Please select a cryptocurrency." }),
  dateRange: z.object({
    from: z.date(),
    to: z.date(),
  }).refine(data => data.from < data.to, {
    message: "Start date must be before end date.",
    path: ["from"],
  }),
});

export type DcaCalculatorSchema = z.infer<typeof dcaCalculatorSchema>;

export const futureValueCalculatorSchema = z.object({
  crypto: z.string().min(1, { message: "Please select a cryptocurrency." }),
  investmentAmount: z.coerce.number().positive({ message: "Investment amount must be positive." }),
  currentPrice: z.coerce.number().positive({ message: "Current price must be positive." }),
  targetPrice: z.coerce.number().positive({ message: "Target price must be positive." }),
}).refine(data => data.targetPrice > data.currentPrice, {
  message: "Target price must be greater than the current price.",
  path: ["targetPrice"],
});

export type FutureValueCalculatorSchema = z.infer<typeof futureValueCalculatorSchema>;

export const compoundingCalculatorSchema = z.object({
  principalAmount: z.coerce.number().positive({ message: "Principal amount must be positive." }),
  apy: z.coerce.number().positive({ message: "APY must be positive." }),
  investmentPeriodYears: z.coerce.number().positive({ message: "Investment period must be positive." }),
  compoundingFrequency: z.enum(['daily', 'weekly', 'monthly', 'annually']),
});

export type CompoundingCalculatorSchema = z.infer<typeof compoundingCalculatorSchema>;

export const transactionSchema = z.object({
  id: z.string(),
  type: z.enum(['buy', 'sell']),
  date: z.string().refine((d) => !isNaN(Date.parse(d)), { message: "Invalid date format." }),
  amount: z.coerce.number().positive({ message: "Amount must be positive." }),
  price: z.coerce.number().positive({ message: "Price must be positive." }),
});

export type TransactionSchema = z.infer<typeof transactionSchema>;

export const capitalGainsCalculatorSchema = z.object({
  transactions: z.array(transactionSchema),
  method: z.enum(['fifo', 'lifo', 'average']),
});

export type CapitalGainsCalculatorSchema = z.infer<typeof capitalGainsCalculatorSchema>;

export const incomeTaxCalculatorSchema = z.object({
    country: z.string().min(1, { message: "Please select a country." }),
    cryptoIncome: z.coerce.number().positive({ message: "Income amount must be positive." }),
    taxRate: z.coerce.number().min(0, { message: "Tax rate cannot be negative." }).max(100, { message: "Tax rate cannot be over 100." }),
});

export type IncomeTaxCalculatorSchema = z.infer<typeof incomeTaxCalculatorSchema>;
