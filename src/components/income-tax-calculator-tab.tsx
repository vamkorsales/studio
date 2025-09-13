"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { calculateIncomeTax, IncomeTaxCalculatorOutput } from "@/ai/flows/income-tax-calculator-flow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IncomeTaxCalculatorSchema, incomeTaxCalculatorSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { countries } from "@/lib/countries";

const StatCard = ({ label, value, description, isPositive }: { label: string; value: string; description?: string, isPositive?: boolean }) => (
  <Card>
    <CardHeader className="pb-2">
      <CardDescription>{label}</CardDescription>
      <CardTitle className={cn("text-2xl", isPositive === true && "text-green-500", isPositive === false && "text-red-500")}>{value}</CardTitle>
    </CardHeader>
    {description && <CardContent><p className="text-xs text-muted-foreground">{description}</p></CardContent>}
  </Card>
);

export function IncomeTaxCalculatorTab() {
  const [result, setResult] = useState<IncomeTaxCalculatorOutput | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");
  const { toast } = useToast();

  const defaultCountry = countries.find(c => c.value === "us");

  const form = useForm<IncomeTaxCalculatorSchema>({
    resolver: zodResolver(incomeTaxCalculatorSchema),
    defaultValues: {
      country: defaultCountry?.value || "",
      cryptoIncome: 1000,
      taxRate: defaultCountry?.taxRate || 0,
    },
  });

  const handleCountryChange = (countryValue: string) => {
    const country = countries.find(c => c.value === countryValue);
    if (country) {
      form.setValue("taxRate", country.taxRate);
      setSelectedCurrency(country.currency);
    }
  };

  async function onSubmit(values: IncomeTaxCalculatorSchema) {
    setIsCalculating(true);
    setResult(null);

    try {
      const apiResult = await calculateIncomeTax({
        cryptoIncome: values.cryptoIncome,
        taxRate: values.taxRate
      });
      setResult(apiResult);
    } catch (error) {
      console.error("Income Tax Calculation failed:", error);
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: selectedCurrency }).format(value);
  }

  return (
    <Card className="mt-6 border-primary/50 shadow-lg shadow-primary/10">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary">
              Crypto Income Tax Calculator
            </CardTitle>
            <CardDescription>
              Estimate the income tax on your crypto earnings from airdrops, mining, staking, etc.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                        field.onChange(value);
                        handleCountryChange(value);
                    }} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a country" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {countries.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cryptoIncome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Crypto Income (in {selectedCurrency})</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="1000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="taxRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Income Tax Rate (%)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="25" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-start">
            <Button type="submit" disabled={isCalculating}>
              {isCalculating ? <Loader2 className="animate-spin" /> : "Calculate Tax"}
            </Button>
            {result && (
              <Card className="mt-6 w-full bg-background/50">
                <CardHeader>
                  <CardTitle className="text-lg text-muted-foreground">
                    Tax Estimation Results
                  </CardTitle>
                   <CardDescription>
                    This is an estimate for informational purposes only. Consult a tax professional for advice.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <StatCard 
                    label="Taxable Income" 
                    value={formatCurrency(result.taxableIncome)}
                  />
                  <StatCard 
                    label="Estimated Tax Owed" 
                    value={formatCurrency(result.estimatedTaxOwed)}
                    isPositive={false}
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
