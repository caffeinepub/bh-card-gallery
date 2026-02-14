interface SportCardTemplate {
  frameImage: string;
  borderClass: string;
  badgeClass: string;
}

export function getSportCardTemplate(sport: string): SportCardTemplate {
  const sportLower = sport.toLowerCase();
  
  switch (sportLower) {
    case 'baseball':
      return {
        frameImage: '/assets/generated/card-frame-baseball.dim_1200x1600.png',
        borderClass: 'border-amber-700',
        badgeClass: 'bg-amber-700 text-white hover:bg-amber-800',
      };
    case 'basketball':
      return {
        frameImage: '/assets/generated/card-frame-basketball.dim_1200x1600.png',
        borderClass: 'border-orange-600',
        badgeClass: 'bg-orange-600 text-white hover:bg-orange-700',
      };
    case 'football':
      return {
        frameImage: '/assets/generated/card-frame-football.dim_1200x1600.png',
        borderClass: 'border-green-700',
        badgeClass: 'bg-green-700 text-white hover:bg-green-800',
      };
    default:
      // Default template for unknown sports
      return {
        frameImage: '/assets/generated/card-frame-baseball.dim_1200x1600.png',
        borderClass: 'border-primary',
        badgeClass: 'bg-primary text-primary-foreground hover:bg-primary/90',
      };
  }
}
