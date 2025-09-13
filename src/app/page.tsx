import { getTrendingCoins } from '@/ai/flows/trending-coins-recommendation';
import { ConverterTab } from '@/components/converter-tab';
import { DcaCalculatorTab } from '@/components/dca-calculator-tab';
import { Header } from '@/components/header';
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
          <TabsList className="grid w-full grid-cols-4 border bg-card">
            <TabsTrigger value="converter">Converter</TabsTrigger>
            <TabsTrigger value="mining">Mining Calculator</TabsTrigger>
            <TabsTrigger value="dca">DCA Calculator</TabsTrigger>
            <TabsTrigger value="trending">Trending Coins</TabsTrigger>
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
          <TabsContent value="trending">
            <TrendingCoinsTab data={trendingCoinsData} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
