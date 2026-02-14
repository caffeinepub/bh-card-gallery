import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface EmptyStateProps {
  onAddCard: () => void;
}

export default function EmptyState({ onAddCard }: EmptyStateProps) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-2xl px-4">
        <img
          src="/assets/generated/empty-state-illustration.dim_1600x900.png"
          alt="Empty collection"
          className="w-full max-w-md mx-auto mb-8 rounded-lg"
        />
        <h2 className="text-3xl font-bold tracking-tight mb-4">
          Start Your Collection
        </h2>
        <p className="text-lg text-muted-foreground mb-8">
          Upload photos of your sports cards to create a beautiful digital gallery.
          Track values, organize by player or set, and watch your collection grow.
        </p>
        <Button onClick={onAddCard} size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          Add Your First Card
        </Button>
      </div>
    </div>
  );
}
