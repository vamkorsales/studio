"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { calculateMiningProfit } from "@/ai/flows/mining-calculator-flow";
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
import { CurrencySelect } from "./currency-select";

export function MiningCalculatorTab() {
  const [dailyProfit, setDailyProfit] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const form = useForm<MiningCalculatorSchema>({
    resolver: zodResolver(miningCalculatorSchema),
    defaultValues: {
      hashRate: 100,
      crypto: "bitcoin",
      powerConsumption: 1500,
      electricityCost: 0.1,
    },
  });

  async function onSubmit(values: MiningCalculatorSchema) {
    setIsCalculating(true);
    setDailyProfit(null);

    try {
      const result = await calculateMiningProfit(values);
      setDailyProfit(
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(result.dailyProfit)
      );
    } catch (error) {
      console.error("Calculation failed:", error);
      setDailyProfit("Calculation error.");
    }

    setIsCalculating(false);
  }

  return (
    <>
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
                    <CurrencySelect
                      items={cryptoCurrencies.filter(c => c.difficulty && c.blockReward)}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select crypto..."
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
      <div className="prose prose-invert mt-12 max-w-none text-muted-foreground">
        <h2 className="text-2xl font-headline text-primary">
          Maximize Your Mining with Our Profitability Calculator
        </h2>
        <p>
          Cryptocurrency mining can be a profitable venture, but it's essential to understand the numbers before you dive in. Our AI-powered Mining Profitability Calculator is designed to give you a clear estimate of your potential earnings. By inputting your hardware's hash rate, power consumption, and your electricity cost, you can get a real-time projection of your daily profits for various cryptocurrencies like Bitcoin, Ethereum, and more.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          How Does the Mining Calculator Work?
        </h3>
        <p>
          Our calculator takes the key variables that determine mining profitability and combines them with live market data. The AI-driven backend fetches the current price, network difficulty, and block reward for the selected cryptocurrency. This ensures your profit calculation is based on the most up-to-date information available.
        </p>
        <ul>
            <li><strong>Hash Rate:</strong> This is the processing power of your mining hardware, measured in megahashes per second (MH/s). A higher hash rate increases your chances of solving a block and earning a reward.</li>
            <li><strong>Power Consumption:</strong> Mining rigs consume a significant amount of electricity. This input, measured in Watts, is crucial for calculating your operational costs.</li>
            <li><strong>Electricity Cost:</strong> The price you pay for electricity, measured in dollars per kilowatt-hour ($/kWh), is one of the most significant factors affecting your net profit.</li>
            <li><strong>Cryptocurrency Data:</strong> The tool automatically pulls the latest network difficulty, block reward, and current market price to ensure the calculation is accurate and relevant.</li>
        </ul>

        <h3 className="text-xl font-headline text-primary/90">
          Why Is Mining Profitability So Important?
        </h3>
        <p>
          The crypto market is volatile, and mining difficulty is constantly adjusting. A setup that is profitable one day might not be the next. Using a profitability calculator helps you:
        </p>
        <ul>
          <li>
            <strong>Make Informed Hardware Decisions:</strong> Before investing in expensive mining hardware (like ASICs or GPUs), you can estimate its potential return on investment.
          </li>
          <li>
            <strong>Optimize Your Operations:</strong> By understanding your costs, you can make decisions to improve profitability, such as finding cheaper electricity sources or switching to more efficient hardware.
          </li>
          <li>
            <strong>Choose the Right Coin to Mine:</strong> Our tool allows you to compare the profitability of different Proof-of-Work cryptocurrencies, helping you allocate your hash power to the most lucrative option at any given time.
          </li>
          <li>
            <strong>Plan for the Future:</strong> While no calculator can predict future prices, understanding your current profitability provides a baseline for making long-term strategic decisions.
          </li>
        </ul>
        
        <p>
          <em>
            Disclaimer: The calculations provided are estimates based on current market conditions and network statistics. Actual mining profits can vary due to fluctuations in cryptocurrency prices, network difficulty, and other factors. This tool should be used for informational purposes only and does not constitute financial advice.
          </em>
        </p>
      </div>
    </>
  );
}
