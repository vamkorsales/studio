"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { convertCrypto } from "@/ai/flows/crypto-converter-flow";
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
import { cryptoCurrencies, fiatCurrencies } from "@/lib/data";
import { ConverterSchema, converterSchema } from "@/lib/schemas";
import { CurrencyCombobox } from "./currency-combobox";

export function ConverterTab() {
  const [result, setResult] = useState<string | null>(null);
  const [calculation, setCalculation] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const form = useForm<ConverterSchema>({
    resolver: zodResolver(converterSchema),
    defaultValues: {
      amount: 1,
      from: "bitcoin",
      to: "usd",
    },
  });

  async function onSubmit(values: ConverterSchema) {
    setIsCalculating(true);
    setResult(null);
    setCalculation(null);

    try {
      const { convertedAmount } = await convertCrypto({
        amount: values.amount,
        from: values.from,
        to: values.to,
      });

      const fromLabel = cryptoCurrencies.find(
        (c) => c.value === values.from
      )?.label;
      const toLabel = fiatCurrencies.find((f) => f.value === values.to)?.label;

      const formatOptions: Intl.NumberFormatOptions = {
        style: "currency",
        currency: values.to.toUpperCase(),
      };

      if (convertedAmount > 0 && convertedAmount < 1) {
        formatOptions.minimumFractionDigits = 2;
        formatOptions.maximumFractionDigits = 8;
      }

      setResult(
        new Intl.NumberFormat("en-US", formatOptions).format(convertedAmount)
      );

      setCalculation(
        `${values.amount} ${fromLabel || values.from} to ${
          toLabel || values.to
        }`
      );
    } catch (error) {
      console.error("Conversion failed:", error);
      setResult("Error in conversion.");
    }

    setIsCalculating(false);
  }

  return (
    <Card className="mt-6 border-primary/50 shadow-lg shadow-primary/10">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary">
              Crypto-to-Fiat Converter
            </CardTitle>
            <CardDescription>
              Convert cryptocurrency amounts to fiat currencies in real-time.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-3">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="1.0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="from"
              render={({ field }) => (
                <FormItem className="flex flex-col justify-end">
                  <FormLabel>From (Crypto)</FormLabel>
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
              name="to"
              render={({ field }) => (
                <FormItem className="flex flex-col justify-end">
                  <FormLabel>To (Fiat)</FormLabel>
                  <CurrencyCombobox
                    items={fiatCurrencies}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Select fiat..."
                    searchPlaceholder="Search fiat..."
                    emptyText="No fiat currency found."
                  />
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
                "Convert"
              )}
            </Button>
            {result && (
              <Card className="mt-6 w-full bg-background/50">
                <CardHeader>
                  <CardTitle className="text-lg text-muted-foreground">
                    Conversion Result
                  </CardTitle>
                  <CardDescription>{calculation}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-accent">{result}</p>
                </CardContent>
              </Card>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
