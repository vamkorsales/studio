"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { calculateCompounding, CompoundingCalculatorOutput } from "@/ai/flows/compounding-calculator-flow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CompoundingCalculatorSchema, compoundingCalculatorSchema } from "@/lib/schemas";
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

export function CompoundingCalculatorTab() {
  const [result, setResult] = useState<CompoundingCalculatorOutput | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { toast } = useToast();

  const form = useForm<CompoundingCalculatorSchema>({
    resolver: zodResolver(compoundingCalculatorSchema),
    defaultValues: {
      principalAmount: 1000,
      apy: 5,
      investmentPeriodYears: 5,
      compoundingFrequency: "daily",
    },
  });

  async function onSubmit(values: CompoundingCalculatorSchema) {
    setIsCalculating(true);
    setResult(null);

    try {
      const apiResult = await calculateCompounding(values);
      setResult(apiResult);
    } catch (error) {
      console.error("Compounding Calculation failed:", error);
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
              Compounding Calculator
            </CardTitle>
            <CardDescription>
              See how your investment grows over time with the power of compounding.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="principalAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Principal Amount ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="1000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="apy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Annual Percentage Yield (APY %)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="investmentPeriodYears"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Investment Period (Years)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="compoundingFrequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Compounding Frequency</FormLabel>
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
                      <SelectItem value="annually">Annually</SelectItem>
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
                    Investment Growth Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <StatCard 
                    label="Future Value" 
                    value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.futureValue)}
                  />
                  <StatCard 
                    label="Total Interest Earned" 
                    value={`${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.totalInterest)}`}
                    isPositive={result.totalInterest >= 0}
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
