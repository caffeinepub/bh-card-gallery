/**
 * Utility for consistent profit/loss styling across the application.
 * Returns Tailwind classes for profit (green) or loss (red) based on the value.
 */
export function getProfitLossColorClass(profitAmount: number): string {
  return profitAmount >= 0 ? 'text-success' : 'text-destructive';
}
