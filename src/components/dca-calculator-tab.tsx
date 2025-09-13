"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { addDays, format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { calculateDca, DcaCalculatorOutput } from "@/ai/flows/dca-calculator-flow";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cryptoCurrencies } from "@/lib/data";
import { DcaCalculatorSchema, dcaCalculatorSchema } from "@/lib/schemas";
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


export function DcaCalculatorTab() {
  const [result, setResult] = useState<DcaCalculatorOutput | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { toast } = useToast();

  const form = useForm<DcaCalculatorSchema>({
    resolver: zodResolver(dcaCalculatorSchema),
    defaultValues: {
      investmentAmount: 100,
      investmentFrequency: "weekly",
      crypto: "bitcoin",
      dateRange: {
        from: addDays(new Date(), -365),
        to: new Date(),
      },
    },
  });

  async function onSubmit(values: DcaCalculatorSchema) {
    setIsCalculating(true);
    setResult(null);

    try {
      if (!values.dateRange.from || !values.dateRange.to) {
        throw new Error("Please select a valid date range.");
      }
      
      const apiResult = await calculateDca({
        investmentAmount: values.investmentAmount,
        investmentFrequency: values.investmentFrequency,
        crypto: values.crypto,
        startDate: format(values.dateRange.from, "yyyy-MM-dd"),
        endDate: format(values.dateRange.to, "yyyy-MM-dd"),
      });
      setResult(apiResult);
    } catch (error) {
      console.error("DCA Calculation failed:", error);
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
                Dollar Cost Averaging (DCA) Calculator
              </CardTitle>
              <CardDescription>
                Estimate the performance of a DCA strategy for your favorite crypto.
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
                name="dateRange"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Investment Period</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value?.from ? (
                              field.value.to ? (
                                <>
                                  {format(field.value.from, "LLL dd, y")} -{" "}
                                  {format(field.value.to, "LLL dd, y")}
                                </>
                              ) : (
                                format(field.value.from, "LLL dd, y")
                              )
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={field.value?.from}
                          selected={field.value}
                          onSelect={field.onChange}
                          numberOfMonths={2}
                          disabled={(date) => date > new Date() || date < new Date("2013-01-01")}
                        />
                      </PopoverContent>
                    </Popover>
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
                      <Input type="number" placeholder="100" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="investmentFrequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Investment Frequency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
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
                      DCA Strategy Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 md:grid-cols-3">
                    <StatCard label="Total Invested" value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.totalInvested)} description={`${result.numberOfInvestments} investments`} />
                    <StatCard label="Current Value" value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.currentValue)} description={`${result.totalCoins.toFixed(6)} coins`} />
                    <StatCard 
                      label="Profit / Loss" 
                      value={`${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.profitOrLoss)}`}
                      description={`${result.profitOrLossPercentage.toFixed(2)}%`}
                      isPositive={result.profitOrLoss >= 0}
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
          Master the Market with the Dollar Cost Averaging (DCA) Calculator
        </h2>
        <p>
          Dollar Cost Averaging, or DCA, is a powerful investment strategy that helps mitigate the impact of market volatility. Instead of investing a large lump sum at once, you invest smaller, fixed amounts of money at regular intervals. Our DCA Calculator allows you to simulate this strategy using historical data for cryptocurrencies like Bitcoin, Ethereum, and more.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          How Our DCA Calculator Works
        </h3>
        <p>
          This tool uses historical price data to show you how a DCA strategy would have performed over a specific period. Our AI-driven backend fetches the price of your chosen cryptocurrency for each investment date within your selected range.
        </p>
        <ul>
            <li><strong>Select a Cryptocurrency:</strong> Choose from a wide range of digital assets.</li>
            <li><strong>Define Your Investment Period:</strong> Set the start and end dates for your simulation.</li>
            <li><strong>Enter Your Investment Amount:</strong> Specify how much you want to invest at each interval (e.g., $100).</li>
            <li><strong>Choose Your Frequency:</strong> Decide whether you want to invest daily, weekly, or monthly.</li>
        </ul>
        <p>
          The calculator then computes the total amount invested, the total coins accumulated, the average cost per coin, and the current market value of your holdings, giving you a clear picture of your potential profit or loss.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          Why Use a DCA Strategy for Crypto?
        </h3>
        <p>
          The cryptocurrency market is notoriously volatile. Trying to "time the market" by buying at the absolute low is nearly impossible. DCA offers a disciplined, less emotional approach to investing.
        </p>
        <ul>
          <li>
            <strong>Reduces Risk:</strong> By spreading your purchases over time, you avoid the risk of investing all your capital at a market peak.
          </li>
          <li>
            <strong>Averages Out Your Purchase Price:</strong> You buy more coins when the price is low and fewer when the price is high, which can lead to a lower average cost over time.
          </li>
          <li>
            <strong>Promotes Consistency:</strong> It automates the investment process, helping you build your portfolio steadily without being swayed by short-term market noise.
          </li>
          <li>
            <strong>Accessible to Everyone:</strong> DCA allows you to start investing with small amounts, making it a great strategy for beginners and seasoned investors alike.
          </li>
        </ul>
        
        <p>
          <em>
            Disclaimer: Past performance is not indicative of future results. This calculator is for informational and illustrative purposes only and should not be considered investment advice. The cryptocurrency market is speculative and involves a high degree of risk.
          </em>
        </p>
      </div>
    </>
  );
}
