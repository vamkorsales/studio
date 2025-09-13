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
  );
}
