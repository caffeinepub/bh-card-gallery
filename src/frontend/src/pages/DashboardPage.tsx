import { useState, useMemo } from 'react';
import { useGetAllCards, CardWithId } from '../hooks/useQueries';
import AppLayout from '../components/AppLayout';
import CardGallery from '../components/CardGallery';
import EmptyState from '../components/EmptyState';
import CollectionSummary from '../components/CollectionSummary';
import GalleryControls from '../components/GalleryControls';
import CardFormDialog from '../components/CardFormDialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { calculateProfit } from '../utils/cardCalculations';
import { normalizeTag } from '../utils/tags';

export default function DashboardPage() {
  const { data: cardsWithIds = [], isLoading } = useGetAllCards();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'dateAcquired' | 'year' | 'profitLoss'>('dateAcquired');
  const [filterCondition, setFilterCondition] = useState<string>('all');
  const [filterSport, setFilterSport] = useState<string>('all');
  const [filterTag, setFilterTag] = useState<string>('all');

  // Get unique conditions for filter (exclude empty/undefined)
  const conditions = useMemo(() => {
    const uniqueConditions = new Set(
      cardsWithIds
        .map((item) => item.card.condition)
        .filter((condition): condition is string => !!condition)
    );
    return Array.from(uniqueConditions).sort();
  }, [cardsWithIds]);

  // Get unique sports for filter
  const sports = useMemo(() => {
    const uniqueSports = new Set(cardsWithIds.map((item) => item.card.sport));
    return Array.from(uniqueSports).sort();
  }, [cardsWithIds]);

  // Get all unique tags for filter
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    cardsWithIds.forEach((item) => {
      if (item.card.tags) {
        item.card.tags.forEach((tag) => tagSet.add(tag));
      }
    });
    return Array.from(tagSet).sort();
  }, [cardsWithIds]);

  // Filter and sort cards
  const filteredAndSortedCards = useMemo(() => {
    let result = [...cardsWithIds];

    // Enhanced search filter - matches player name, team, and set
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.card.playerName.toLowerCase().includes(query) ||
        item.card.team.toLowerCase().includes(query) ||
        item.card.set.toLowerCase().includes(query)
      );
    }

    // Condition filter
    if (filterCondition !== 'all') {
      result = result.filter((item) => item.card.condition === filterCondition);
    }

    // Sport filter (case-insensitive)
    if (filterSport !== 'all') {
      result = result.filter((item) => 
        item.card.sport.toLowerCase() === filterSport.toLowerCase()
      );
    }

    // Tag filter
    if (filterTag !== 'all') {
      const normalizedFilterTag = normalizeTag(filterTag);
      result = result.filter((item) =>
        item.card.tags && item.card.tags.some((tag) => normalizeTag(tag) === normalizedFilterTag)
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'year':
          return Number(b.card.year) - Number(a.card.year);
        case 'profitLoss': {
          // Only consider sold cards for profit/loss sorting
          const profitA = a.card.soldPrice !== undefined ? calculateProfit(a.card.purchasePrice, a.card.soldPrice) : -Infinity;
          const profitB = b.card.soldPrice !== undefined ? calculateProfit(b.card.purchasePrice, b.card.soldPrice) : -Infinity;
          return profitB - profitA;
        }
        case 'dateAcquired':
        default: {
          // Handle missing dateAcquired
          const dateA = a.card.dateAcquired ? new Date(a.card.dateAcquired).getTime() : 0;
          const dateB = b.card.dateAcquired ? new Date(b.card.dateAcquired).getTime() : 0;
          return dateB - dateA;
        }
      }
    });

    return result;
  }, [cardsWithIds, searchQuery, sortBy, filterCondition, filterSport, filterTag]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading your collection...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (cardsWithIds.length === 0) {
    return (
      <AppLayout>
        <EmptyState onAddCard={() => setIsAddDialogOpen(true)} />
        <CardFormDialog
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Collection</h1>
            <p className="text-muted-foreground">
              {cardsWithIds.length} {cardsWithIds.length === 1 ? 'card' : 'cards'} in your gallery
            </p>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)} size="lg">
            <Plus className="mr-2 h-5 w-5" />
            Add Card
          </Button>
        </div>

        <CollectionSummary cards={cardsWithIds.map(item => item.card)} />

        <GalleryControls
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          filterCondition={filterCondition}
          onFilterChange={setFilterCondition}
          filterSport={filterSport}
          onSportChange={setFilterSport}
          filterTag={filterTag}
          onTagChange={setFilterTag}
          conditions={conditions}
          sports={sports}
          availableTags={availableTags}
        />

        <CardGallery cardsWithIds={filteredAndSortedCards} />
      </div>

      <CardFormDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />
    </AppLayout>
  );
}
