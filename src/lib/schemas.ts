import { z } from "zod";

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
