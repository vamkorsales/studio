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
    <>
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
      <div className="prose prose-invert mt-12 max-w-none text-muted-foreground">
        <h2 className="text-2xl font-headline text-primary">
          Estimate Your Crypto Income Tax Obligations
        </h2>
        <p>
          Unlike capital gains from trading, crypto received as income is often taxed differently. Whether you're earning crypto from mining, staking rewards, airdrops, or getting paid for services, it's crucial to understand your potential income tax liability. This calculator helps you estimate the tax you might owe on your crypto earnings.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          Country-Specific Tax Rates
        </h3>
        <p>
          Crypto tax regulations are a complex and evolving area of law that varies significantly from one country to another. Our calculator provides estimated income tax rates for a selection of countries to give you a helpful starting point. When you select a country, the tool automatically populates a typical tax rate and adjusts the currency.
        </p>
        
        <h3 className="text-xl font-headline text-primary/90">
          How It Works
        </h3>
        <ul>
          <li>
            <strong>Select Your Country:</strong> Choose your country of residence to get a localized tax estimate.
          </li>
          <li>
            <strong>Enter Your Crypto Income:</strong> Input the total fair market value (in your local currency) of the crypto you received as income at the time you received it.
          </li>
          <li>
            <strong>Adjust Your Tax Rate:</strong> The calculator provides an estimated rate, but since income tax is often based on brackets, you can adjust the percentage to match your specific tax situation for a more accurate calculation.
          </li>
        </ul>
        <p>
          The tool then calculates your total taxable income and provides an estimate of the tax owed based on the rate provided.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          Common Sources of Crypto Income
        </h3>
        <ul>
            <li><strong>Mining:</strong> Earning new coins as a reward for validating transactions on a Proof-of-Work network.</li>
            <li><strong>Staking:</strong> Receiving rewards for participating in the validation process on a Proof-of-Stake network.</li>
            <li><strong>Airdrops:</strong> Receiving free tokens from a project, often as a marketing promotion.</li>
            <li><strong>Getting Paid in Crypto:</strong> Receiving cryptocurrency as payment for goods or services.</li>
            <li><strong>Yield Farming & Liquidity Pools:</strong> Earning rewards for providing liquidity to decentralized finance (DeFi) protocols.</li>
        </ul>

        <p>
          <em>
            Disclaimer: The tax rates provided are estimates for informational purposes and may not reflect your exact tax situation. Tax laws are subject to change and interpretation. This tool does not provide financial or tax advice. We strongly recommend consulting with a qualified tax professional to understand your specific obligations.
          </em>
        </p>
      </div>
    </>
  );
}
