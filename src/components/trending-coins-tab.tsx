import type { TrendingCoinsOutput } from "@/ai/flows/trending-coins-recommendation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "./ui/badge";

interface TrendingCoinsTabProps {
  data: TrendingCoinsOutput;
}

export function TrendingCoinsTab({ data }: TrendingCoinsTabProps) {
  return (
    <Card className="mt-6 border-primary/50 shadow-lg shadow-primary/10">
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-primary">
          Trending Coins to Mine
        </CardTitle>
        <CardDescription>
          AI-powered recommendations for cryptocurrencies based on current
          profitability and market data.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Ticker</TableHead>
                <TableHead className="text-right">Market Cap Rank</TableHead>
                <TableHead className="text-right">Profitability Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.coins.map((coin) => (
                <TableRow key={coin.ticker}>
                  <TableCell className="font-medium">
                    {coin.name}
                     <div className="sm:hidden text-muted-foreground text-xs">{coin.ticker}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{coin.ticker}</TableCell>
                  <TableCell className="text-right">
                    #{coin.marketCapRank}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className="border-accent text-accent">
                      {coin.profitabilityScore}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
