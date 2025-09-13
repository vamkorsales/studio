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
    <>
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
      <div className="prose prose-invert mt-12 max-w-none text-muted-foreground">
        <h2 className="text-2xl font-headline text-primary">
          Unlock the Power of Compounding for Your Crypto Assets
        </h2>
        <p>
          Compounding is one of the most powerful forces in finance, and it's not just for traditional investments. In the world of cryptocurrency, staking, yield farming, and other interest-bearing accounts can turn your digital assets into powerful growth engines. Our Compounding Calculator shows you exactly how your crypto can grow as your earnings generate their own earnings.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          How to Use the Compounding Calculator
        </h3>
        <p>
          This tool is designed to be simple and intuitive. Just provide a few key details about your investment, and our AI-powered backend will project the growth for you.
        </p>
        <ul>
            <li><strong>Principal Amount:</strong> The initial amount of your investment.</li>
            <li><strong>Annual Percentage Yield (APY):</strong> The rate of return you expect to earn on your assets over a year.</li>
            <li><strong>Investment Period:</strong> How many years you plan to let your investment grow.</li>
            <li><strong>Compounding Frequency:</strong> How often the interest is calculated and added to your principal (e.g., daily, monthly). The more frequent, the faster the growth.</li>
        </ul>
        <p>
          The calculator then visualizes the future value of your investment and the total interest you've earned, demonstrating the exponential growth that compounding provides.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          Why Compounding Matters in Crypto
        </h3>
        <ul>
          <li>
            <strong>Accelerate Your Gains:</strong> Compounding allows your investment to grow at an accelerating rate, as you earn returns on both your original principal and the accumulated interest.
          </li>
          <li>
            <strong>Maximize Staking and Yield Farming Rewards:</strong> Many DeFi platforms and Proof-of-Stake networks offer attractive APYs. This calculator helps you understand the long-term potential of those rewards.
          </li>
          <li>
            <strong>Build Long-Term Wealth:</strong> Compounding is a long-term strategy. This tool helps you set realistic expectations and stay focused on your financial goals.
          </li>
          <li>
            <strong>Make Informed Decisions:</strong> Compare different assets or platforms by modeling how their different APYs and compounding frequencies could impact your portfolio over time.
          </li>
        </ul>

        <p>
          <em>
            Disclaimer: The APYs in cryptocurrency can be highly variable and are not guaranteed. This calculator provides an estimate based on the inputs you provide and should be used for informational purposes only. It does not constitute financial advice.
          </em>
        </p>
      </div>
    </>
  );
}
