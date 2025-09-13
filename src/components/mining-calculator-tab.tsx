"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cryptoCurrencies } from "@/lib/data";
import {
  MiningCalculatorSchema,
  miningCalculatorSchema,
} from "@/lib/schemas";
import { CurrencyCombobox } from "./currency-combobox";

export function MiningCalculatorTab() {
  const [dailyProfit, setDailyProfit] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const form = useForm<MiningCalculatorSchema>({
    resolver: zodResolver(miningCalculatorSchema),
    defaultValues: {
      hashRate: 100,
      crypto: "btc",
      powerConsumption: 1500,
      electricityCost: 0.1,
    },
  });

  async function onSubmit(values: MiningCalculatorSchema) {
    setIsCalculating(true);
    setDailyProfit(null);

    await new Promise((resolve) => setTimeout(resolve, 500));

    const crypto = cryptoCurrencies.find(
      (c) => c.value.toLowerCase() === values.crypto.toLowerCase()
    );

    if (
      crypto &&
      crypto.blockReward &&
      crypto.rate &&
      crypto.difficulty
    ) {
      // Simplified profitability calculation. This is for demonstration and not financially accurate.
      const dailyRevenueUSD =
        (((values.hashRate * 1e6) /
          (crypto.difficulty * Math.pow(2, 32) / 600)) *
          crypto.blockReward *
          crypto.rate) / 10;

      const powerCostPerDay =
        (values.powerConsumption / 1000) * 24 * values.electricityCost;

      const profit = dailyRevenueUSD - powerCostPerDay;

      setDailyProfit(
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(profit)
      );
    } else {
      setDailyProfit("Calculation error.");
    }

    setIsCalculating(false);
  }

  return (
    <Card className="mt-6 border-primary/50 shadow-lg shadow-primary/10">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary">
              Mining Profitability Calculator
            </CardTitle>
            <CardDescription>
              Estimate daily mining profits based on your hardware and costs.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="hashRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hash Rate (MH/s)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="100" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="crypto"
              render={({ field }) => (
                <FormItem className="flex flex-col justify-end">
                  <FormLabel>Cryptocurrency</FormLabel>
                  <CurrencyCombobox
                    items={cryptoCurrencies}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Select crypto..."
                    searchPlaceholder="Search crypto..."
                    emptyText="No cryptocurrency found."
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="powerConsumption"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Power Consumption (Watts)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="1500" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="electricityCost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Electricity Cost ($/kWh)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.10" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-start">
            <Button type="submit" disabled={isCalculating}>
              {isCalculating ? (
                <Loader2 className="animate-spin" />
              ) : (
                "Calculate"
              )}
            </Button>
            {dailyProfit && (
              <Card className="mt-6 w-full bg-background/50">
                <CardHeader>
                  <CardTitle className="text-lg text-muted-foreground">
                    Estimated Daily Profit
                  </CardTitle>
                  <CardDescription>
                    This is an estimate. Actual profit may vary.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-accent">{dailyProfit}</p>
                </CardContent>
              </Card>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
