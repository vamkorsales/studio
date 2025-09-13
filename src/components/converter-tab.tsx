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
import { CurrencySelect } from "./currency-select";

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
    <>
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
                    <CurrencySelect
                      items={cryptoCurrencies}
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
                name="to"
                render={({ field }) => (
                  <FormItem className="flex flex-col justify-end">
                    <FormLabel>To (Fiat)</FormLabel>
                    <CurrencySelect
                      items={fiatCurrencies}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select fiat..."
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
      <div className="prose prose-invert mt-12 max-w-none text-muted-foreground">
        <h2 className="text-2xl font-headline text-primary">
          Your Real-Time Cryptocurrency to Fiat Converter
        </h2>
        <p>
          Welcome to the ultimate tool for converting cryptocurrency to fiat
          currency. Whether you're a seasoned trader, a casual investor, or
          simply curious about the value of your digital assets, our converter
          provides fast, accurate, and easy-to-understand results. Get live
          exchange rates for hundreds of cryptocurrencies like Bitcoin (BTC),
          Ethereum (ETH), and Ripple (XRP) into major world currencies like the
          US Dollar (USD), Euro (EUR), and British Pound (GBP).
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          How Our Crypto Converter Works
        </h3>
        <p>
          Our calculator leverages a powerful AI-driven flow that connects
          directly to leading real-time market data APIs, such as CoinGecko.
          This ensures that every conversion you make reflects the most current
          market conditions. Simply enter the amount of crypto you wish to
          convert, select your cryptocurrency, and choose your desired fiat
          currency. The tool instantly fetches the live exchange rate and
          displays the converted amount.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          Why Use a Real-Time Crypto to Fiat Converter?
        </h3>
        <ul>
          <li>
            <strong>Accurate Portfolio Valuation:</strong> Understand the true
            fiat value of your crypto holdings at any moment. This is crucial
            for tracking performance and making informed decisions.
          </li>
          <li>
            <strong>Effortless Trading and Cashing Out:</strong> Planning to
            sell some of your assets? Use the converter to see exactly how much
            fiat you will receive before you execute a trade on an exchange.
          </li>
          <li>
            <strong>Simplified Tax Reporting:</strong> Calculating capital gains
            or income from crypto can be complex. Knowing the precise fiat
            value at the time of a transaction is a critical first step.
          </li>
          <li>
            <strong>Global Accessibility:</strong> Our tool supports a wide
            range of cryptocurrencies and fiat currencies, making it a versatile
            resource for users around the world.
          </li>
        </ul>

        <h3 className="text-xl font-headline text-primary/90">
          Supported Cryptocurrencies and Fiat Currencies
        </h3>
        <p>
          We are constantly expanding our list of supported digital and
          traditional currencies. Our converter currently includes all major
          cryptocurrencies, from market leaders like <strong>Bitcoin</strong>
          and <strong>Ethereum</strong> to popular altcoins like
          <strong>Solana</strong>, <strong>Cardano</strong>, and
          <strong>Dogecoin</strong>. On the fiat side, we support dozens of
          global currencies, including the USD, EUR, JPY, GBP, AUD, CAD, and
          many more, allowing you to get a localized perspective on your crypto's
          value.
        </p>

        <p>
          <em>
            Disclaimer: The cryptocurrency market is highly volatile. The prices
            provided by this converter are for informational purposes only and
            should not be considered financial advice. Always consult with a
            qualified professional before making any investment decisions.
          </em>
        </p>
      </div>
    </>
  );
}
