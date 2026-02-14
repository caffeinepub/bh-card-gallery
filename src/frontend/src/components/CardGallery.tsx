import CardTile from './CardTile';
import type { CardWithId } from '../hooks/useQueries';

interface CardGalleryProps {
  cardsWithIds: CardWithId[];
}

export default function CardGallery({ cardsWithIds }: CardGalleryProps) {
  if (cardsWithIds.length === 0) {
    return (
      <div className="text-center py-12 space-y-2">
        <p className="text-muted-foreground text-lg">No cards match your filters</p>
        <p className="text-sm text-muted-foreground">Try adjusting your search or filter criteria</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {cardsWithIds.map((item) => (
        <CardTile key={item.id.toString()} card={item.card} cardId={item.id} />
      ))}
    </div>
  );
}
