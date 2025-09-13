import { getTrendingCoins } from '@/ai/flows/trending-coins-recommendation';
import { CapitalGainsCalculatorTab } from '@/components/capital-gains-calculator-tab';
import { CompoundingCalculatorTab } from '@/components/compounding-calculator-tab';
import { ConverterTab } from '@/components/converter-tab';
import { DcaCalculatorTab } from '@/components/dca-calculator-tab';
import { FutureValueCalculatorTab } from '@/components/future-value-calculator-tab';
import { Header } from '@/components/header';
import { IncomeTaxCalculatorTab } from '@/components/income-tax-calculator-tab';
import { MiningCalculatorTab } from '@/components/mining-calculator-tab';
import { TrendingCoinsTab } from '@/components/trending-coins-tab';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

export default async function Home() {
  const trendingCoinsData = await getTrendingCoins();

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-8 md:p-12">
      <Header />
      <main className="mt-8 w-full max-w-4xl">
        <Tabs defaultValue="converter" className="w-full">
          <TabsList className="grid w-full grid-cols-8 border bg-card">
            <TabsTrigger value="converter">Converter</TabsTrigger>
            <TabsTrigger value="mining">Mining</TabsTrigger>
            <TabsTrigger value="dca">DCA</TabsTrigger>
            <TabsTrigger value="future">Future Value</TabsTrigger>
            <TabsTrigger value="compounding">Compounding</TabsTrigger>
            <TabsTrigger value="gains">Capital Gains</TabsTrigger>
            <TabsTrigger value="tax">Income Tax</TabsTrigger>
            <TabsTrigger value="trending">Trending</TabsTrigger>
          </TabsList>
          <TabsContent value="converter">
            <ConverterTab />
          </TabsContent>
          <TabsContent value="mining">
            <MiningCalculatorTab />
          </TabsContent>
          <TabsContent value="dca">
            <DcaCalculatorTab />
          </TabsContent>
          <TabsContent value="future">
            <FutureValueCalculatorTab />
          </TabsContent>
          <TabsContent value="compounding">
            <CompoundingCalculatorTab />
          </TabsContent>
           <TabsContent value="gains">
            <CapitalGainsCalculatorTab />
          </TabsContent>
           <TabsContent value="tax">
            <IncomeTaxCalculatorTab />
          </TabsContent>
          <TabsContent value="trending">
            <TrendingCoinsTab data={trendingCoinsData} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
