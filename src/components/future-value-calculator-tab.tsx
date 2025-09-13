"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { calculateFutureValue, FutureValueCalculatorOutput } from "@/ai/flows/future-value-calculator-flow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cryptoCurrencies } from "@/lib/data";
import { FutureValueCalculatorSchema, futureValueCalculatorSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const StatCard = ({ label, value, description, isPositive }: { label: string; value: string; description?: string, isPositive?: boolean }) => (
  <Card>
    <CardHeader className="pb-2">
      <CardDescription>{label}</CardDescription>
      <CardTitle className={cn("text-2xl", isPositive === true && "text-green-500", isPositive === false && "text-red-500")}>{value}</CardTitle>
    </CardHeader>
    {description && <CardContent><p className="text-xs text-muted-foreground">{description}</p></CardContent>}
  </Card>
);

export function FutureValueCalculatorTab() {
  const [result, setResult] = useState<FutureValueCalculatorOutput | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { toast } = useToast();

  const form = useForm<FutureValueCalculatorSchema>({
    resolver: zodResolver(futureValueCalculatorSchema),
    defaultValues: {
      crypto: "bitcoin",
      investmentAmount: 1000,
      currentPrice: undefined,
      targetPrice: undefined,
    },
  });
  
  const selectedCrypto = form.watch("crypto");

  useEffect(() => {
    async function fetchPrice() {
      if (!selectedCrypto) return;
      try {
        const priceApiUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${selectedCrypto}&vs_currencies=usd`;
        const priceResponse = await fetch(priceApiUrl);
        if (!priceResponse.ok) throw new Error(`Failed to fetch current price: ${priceResponse.statusText}`);
        const priceData = await priceResponse.json();
        const currentPrice = priceData[selectedCrypto]?.usd;

        if (typeof currentPrice === 'number') {
          form.setValue("currentPrice", currentPrice);
        } else {
          form.resetField("currentPrice");
        }
      } catch (error) {
        console.error("Failed to fetch price", error);
        form.resetField("currentPrice");
         toast({
            variant: "destructive",
            title: "Price Fetch Failed",
            description: "Could not fetch the current price for the selected cryptocurrency.",
        });
      }
    }
    fetchPrice();
  }, [selectedCrypto, form, toast]);


  async function onSubmit(values: FutureValueCalculatorSchema) {
    setIsCalculating(true);
    setResult(null);

    try {
      const apiResult = await calculateFutureValue({
        investmentAmount: values.investmentAmount,
        currentPrice: values.currentPrice,
        targetPrice: values.targetPrice,
      });
      setResult(apiResult);
    } catch (error) {
      console.error("Future Value Calculation failed:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        variant: "destructive",
        title: "Calculation Failed",
        description: errorMessage,
      });
      setResult(null);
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
                Future Value Calculator
              </CardTitle>
              <CardDescription>
                Estimate the potential future value of your crypto investment based on a target price.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="crypto"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cryptocurrency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a cryptocurrency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {cryptoCurrencies.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="investmentAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Investment Amount ($)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="1000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Fetching price..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Future Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex-col items-start">
              <Button type="submit" disabled={isCalculating}>
                {isCalculating ? <Loader2 className="animate-spin" /> : "Calculate"}
              </Button>
              {result && (
                <Card className="mt-6 w-full bg-background/50">
                  <CardHeader>
                    <CardTitle className="text-lg text-muted-foreground">
                      Potential Investment Outcome
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 md:grid-cols-3">
                    <StatCard label="Future Value" value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.futureValue)} description={`${result.coinsPurchased.toFixed(6)} coins`} />
                    <StatCard 
                      label="Potential Profit" 
                      value={`${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.potentialProfit)}`}
                      isPositive={result.potentialProfit >= 0}
                    />
                    <StatCard 
                      label="Return on Investment (ROI)"
                      value={`${result.roiPercentage.toFixed(2)}%`}
                      isPositive={result.roiPercentage >= 0}
                    />
                  </CardContent>
                </Card>
              )}
            </CardFooter>
          </form>
        </Form>
      </Card>
      <div className="prose prose-invert mt-12 max-w-none text-muted-foreground">
        <h2 className="text-2xl font-headline text-primary">
          Project Your Crypto Growth with the Future Value Calculator
        </h2>
        <p>
          Ever wonder what your crypto investment could be worth if Bitcoin hits $100,000? Our Future Value Calculator is designed to answer that exact question. By setting a target price for your favorite cryptocurrency, you can get a clear estimate of your potential returns and see how your initial investment might grow.
        </p>
        <h3 className="text-xl font-headline text-primary/90">
          How It Works: Simple Inputs, Powerful Insights
        </h3>
        <p>
          Our AI-powered calculator simplifies the process of projecting your investment's future. It automatically fetches the current market price for your chosen asset and then uses your inputs to run the numbers.
        </p>
        <ul>
            <li><strong>Initial Investment:</strong> Enter the amount of money you've invested or plan to invest.</li>
            <li><strong>Current Price:</strong> The tool fetches the live price for you, ensuring the calculation is based on up-to-the-minute data.</li>
            <li><strong>Target Future Price:</strong> This is where you set your goal. What price do you believe your crypto will reach?</li>
        </ul>
        <p>
          Based on this information, the calculator instantly shows you the potential future value of your holdings, your potential profit, and the return on investment (ROI) percentage.
        </p>
        <h3 className="text-xl font-headline text-primary/90">
          Why Is a Future Value Calculator Useful for Crypto Investors?
        </h3>
        <ul>
          <li>
            <strong>Set Clear Price Targets:</strong> It helps you visualize your goals and create a tangible target for your investment strategy.
          </li>
          <li>
            <strong>Understand Potential ROI:</strong> See the potential upside of your investment in clear dollar terms, which can help in making decisions about when to take profits.
          </li>
          <li>
            <strong>Compare Different Scenarios:</strong> Easily run multiple calculations to compare how different target prices would affect your returns.
          </li>
          <li>
            <strong>Stay Motivated:</strong> Seeing the potential for growth can help you stay focused on your long-term investment plan, even during periods of market volatility.
          </li>
        </ul>
        <p>
          <em>
            Disclaimer: This calculator is a projection tool based on the inputs provided and does not guarantee future results. The cryptocurrency market is highly speculative and unpredictable. These calculations should be used for informational purposes only and are not financial advice.
          </em>
        </p>
      </div>
    </>
  );
}
