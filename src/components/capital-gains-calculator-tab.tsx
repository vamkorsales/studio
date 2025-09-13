"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { format } from "date-fns";

import { calculateCapitalGains, CapitalGainsCalculatorOutput } from "@/ai/flows/capital-gains-calculator-flow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CapitalGainsCalculatorSchema, capitalGainsCalculatorSchema, TransactionSchema } from "@/lib/schemas";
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

export function CapitalGainsCalculatorTab() {
  const [result, setResult] = useState<CapitalGainsCalculatorOutput | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { toast } = useToast();

  const form = useForm<CapitalGainsCalculatorSchema>({
    resolver: zodResolver(capitalGainsCalculatorSchema),
    defaultValues: {
      transactions: [],
      method: "fifo",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "transactions",
  });

  const [newTransaction, setNewTransaction] = useState<Omit<TransactionSchema, "id">>({
    type: "buy",
    date: format(new Date(), "yyyy-MM-dd"),
    amount: 0,
    price: 0,
  });

  const handleAddTransaction = () => {
    if (newTransaction.amount > 0 && newTransaction.price > 0) {
      append({ ...newTransaction, id: crypto.randomUUID() });
      setNewTransaction({ type: "buy", date: format(new Date(), "yyyy-MM-dd"), amount: 0, price: 0 });
    } else {
        toast({
            variant: "destructive",
            title: "Invalid Transaction",
            description: "Please enter a positive amount and price.",
        });
    }
  };

  async function onSubmit(values: CapitalGainsCalculatorSchema) {
    setIsCalculating(true);
    setResult(null);

    try {
      if (values.transactions.length < 2 || !values.transactions.some(t => t.type === 'sell')) {
        throw new Error("Please add at least one buy and one sell transaction.");
      }
      const apiResult = await calculateCapitalGains(values);
      setResult(apiResult);
    } catch (error) {
      console.error("Capital Gains Calculation failed:", error);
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
                Capital Gains/Loss Calculator
              </CardTitle>
              <CardDescription>
                Calculate your crypto capital gains or losses using different accounting methods.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Transactions Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field, index) => (
                      <TableRow key={field.id}>
                        <TableCell className="capitalize">{field.type}</TableCell>
                        <TableCell>{field.date}</TableCell>
                        <TableCell>{field.amount}</TableCell>
                        <TableCell>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(field.price)}</TableCell>
                        <TableCell>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(field.amount * field.price)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => remove(index)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {/* New Transaction Input Row */}
                    <TableRow>
                      <TableCell>
                        <Select value={newTransaction.type} onValueChange={(value: "buy" | "sell") => setNewTransaction(prev => ({...prev, type: value}))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="buy">Buy</SelectItem>
                            <SelectItem value="sell">Sell</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input type="date" value={newTransaction.date} onChange={(e) => setNewTransaction(prev => ({...prev, date: e.target.value}))} />
                      </TableCell>
                      <TableCell>
                        <Input type="number" placeholder="0.5" value={newTransaction.amount} onChange={(e) => setNewTransaction(prev => ({...prev, amount: parseFloat(e.target.value) || 0}))} />
                      </TableCell>
                      <TableCell>
                        <Input type="number" placeholder="50000" value={newTransaction.price} onChange={(e) => setNewTransaction(prev => ({...prev, price: parseFloat(e.target.value) || 0}))} />
                      </TableCell>
                      <TableCell>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(newTransaction.amount * newTransaction.price)}</TableCell>
                      <TableCell>
                        <Button type="button" onClick={handleAddTransaction}>Add</Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              {/* Accounting Method */}
              <FormField
                control={form.control}
                name="method"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Accounting Method</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="fifo">FIFO (First-In, First-Out)</SelectItem>
                        <SelectItem value="lifo">LIFO (Last-In, First-Out)</SelectItem>
                        <SelectItem value="average">Average Cost</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex-col items-start">
              <Button type="submit" disabled={isCalculating}>
                {isCalculating ? <Loader2 className="animate-spin" /> : "Calculate Capital Gains"}
              </Button>
              {result && (
                <Card className="mt-6 w-full bg-background/50">
                  <CardHeader>
                    <CardTitle className="text-lg text-muted-foreground">
                      Calculation Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 md:grid-cols-3">
                    <StatCard 
                      label="Total Gain / Loss" 
                      value={`${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.totalGainOrLoss)}`}
                      isPositive={result.totalGainOrLoss >= 0}
                    />
                    <StatCard 
                      label="Total Proceeds (from sales)" 
                      value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.totalProceeds)}
                    />
                    <StatCard 
                      label="Total Cost Basis (of sold assets)" 
                      value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.totalCostBasis)}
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
          Simplify Your Crypto Taxes with Our Capital Gains Calculator
        </h2>
        <p>
          Calculating capital gains and losses on your cryptocurrency transactions is one of the most complex aspects of crypto tax reporting. Our Capital Gains Calculator is designed to simplify this process. By logging your buy and sell transactions, you can accurately determine your taxable gains or losses according to different accounting standards.
        </p>

        <h3 className="text-xl font-headline text-primary/90">
          Supporting Multiple Accounting Methods
        </h3>
        <p>
          Tax regulations can vary by jurisdiction, and different accounting methods can have a significant impact on your tax liability. Our calculator supports the most common methods:
        </p>
        <ul>
            <li><strong>FIFO (First-In, First-Out):</strong> This method assumes that the first coins you bought are the first ones you sold. In a rising market, this can often lead to a higher capital gain.</li>
            <li><strong>LIFO (Last-In, First-Out):</strong> This method assumes the most recently purchased coins are the first to be sold. This can be advantageous in certain tax situations, though it is not permitted in all countries (e.g., the U.S.).</li>
            <li><strong>Average Cost:</strong> This method calculates the average cost of all your coins and uses that average to determine the cost basis for any sales.</li>
        </ul>
        
        <h3 className="text-xl font-headline text-primary/90">
          How to Use the Calculator
        </h3>
        <p>
         Simply enter each of your transactions—both buys and sells—including the date, amount of crypto, and the price per coin at the time of the transaction. Once your transaction history is complete, select your preferred accounting method. The tool will instantly calculate:
        </p>
        <ul>
          <li>
            <strong>Total Proceeds:</strong> The total amount of money you received from your sales.
          </li>
          <li>
            <strong>Total Cost Basis:</strong> The total original purchase price of the assets you sold.
          </li>
          <li>
            <strong>Total Gain or Loss:</strong> The difference between your proceeds and cost basis, which is the figure you'll need for tax reporting.
          </li>
        </ul>

        <p>
          <em>
            Disclaimer: Tax laws are complex and vary by jurisdiction. This tool is for informational purposes to help you estimate your potential capital gains or losses. It is not a substitute for professional tax advice. Always consult with a qualified tax advisor regarding your specific financial situation.
          </em>
        </p>
      </div>
    </>
  );
}
