import { Card } from '../backend';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export function calculateProfit(purchasePrice: number, soldPrice: number): number {
  return soldPrice - purchasePrice;
}

export interface CollectionStats {
  totalCards: number;
  totalInvested: number;
  totalSoldValue: number;
  totalProfit: number;
  soldCards: number;
  unsoldCards: number;
}

export function calculateCollectionStats(cards: Card[]): CollectionStats {
  const totalCards = cards.length;
  const totalInvested = cards.reduce((sum, card) => sum + card.purchasePrice, 0);
  
  const soldCards = cards.filter(card => card.soldPrice !== undefined);
  const unsoldCards = cards.filter(card => card.soldPrice === undefined);
  
  const totalSoldValue = soldCards.reduce((sum, card) => sum + (card.soldPrice || 0), 0);
  const totalSoldInvestment = soldCards.reduce((sum, card) => sum + card.purchasePrice, 0);
  const totalProfit = totalSoldValue - totalSoldInvestment;

  return {
    totalCards,
    totalInvested,
    totalSoldValue,
    totalProfit,
    soldCards: soldCards.length,
    unsoldCards: unsoldCards.length,
  };
}
