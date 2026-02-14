import { Card as UICard, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, Package } from 'lucide-react';
import { formatCurrency, calculateCollectionStats } from '../utils/cardCalculations';
import { getProfitLossColorClass } from '../utils/profitLossStyle';
import { Card } from '../backend';

interface CollectionSummaryProps {
  cards: Card[];
}

export default function CollectionSummary({ cards }: CollectionSummaryProps) {
  const stats = calculateCollectionStats(cards);
  const profitColorClass = getProfitLossColorClass(stats.totalProfit);
  const isProfitable = stats.totalProfit >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <UICard>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Cards</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalCards}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {stats.soldCards} sold, {stats.unsoldCards} in collection
          </p>
        </CardContent>
      </UICard>

      <UICard>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(stats.totalInvested)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Across all cards
          </p>
        </CardContent>
      </UICard>

      <UICard>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Sold</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(stats.totalSoldValue)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            From {stats.soldCards} {stats.soldCards === 1 ? 'card' : 'cards'}
          </p>
        </CardContent>
      </UICard>

      <UICard>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Realized Profit/Loss</CardTitle>
          {isProfitable ? (
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${profitColorClass}`}>
            {formatCurrency(Math.abs(stats.totalProfit))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            From sold cards only
          </p>
        </CardContent>
      </UICard>
    </div>
  );
}
