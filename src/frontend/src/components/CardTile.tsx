import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Edit, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';
import { formatCurrency, calculateProfit } from '../utils/cardCalculations';
import { usePhotoObjectUrl } from '../hooks/usePhotoObjectUrl';
import { getSportCardTemplate } from '../utils/sportCardTemplate';
import { getProfitLossColorClass } from '../utils/profitLossStyle';
import CardFormDialog from './CardFormDialog';
import { useDeleteCard } from '../hooks/useQueries';
import { Card as CardType, CardId } from '../backend';
import { toast } from 'sonner';

interface CardTileProps {
  card: CardType;
  cardId: CardId;
}

export default function CardTile({ card, cardId }: CardTileProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const deleteCardMutation = useDeleteCard();
  
  const isSold = card.soldPrice !== undefined;
  const profit = isSold ? calculateProfit(card.purchasePrice, card.soldPrice!) : null;
  const profitColorClass = profit !== null ? getProfitLossColorClass(profit) : '';
  const isProfit = profit !== null && profit >= 0;
  const imageUrl = usePhotoObjectUrl(card.photo);
  const template = getSportCardTemplate(card.sport);

  const handleDelete = async () => {
    try {
      await deleteCardMutation.mutateAsync(cardId);
      toast.success('Card deleted successfully');
      setIsDeleteDialogOpen(false);
    } catch (error: any) {
      console.error('Failed to delete card:', error);
      const errorMessage = error?.message || 'Failed to delete card. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <>
      <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300">
        <div className="aspect-[3/4] relative overflow-hidden bg-muted">
          {/* Sport card frame background */}
          <div
            className="absolute inset-0 z-0 opacity-20"
            style={{
              backgroundImage: `url(${template.frameImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          
          {/* Card photo */}
          {imageUrl && !imageError ? (
            <div className="relative z-10 w-full h-full p-3">
              <div className={`w-full h-full rounded-lg overflow-hidden border-4 ${template.borderClass}`}>
                <img
                  src={imageUrl}
                  alt={card.playerName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={handleImageError}
                />
              </div>
            </div>
          ) : (
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <p className="text-sm">
                  {imageError ? 'Image failed to load' : 'No image'}
                </p>
              </div>
            </div>
          )}
          
          {/* Sport badge */}
          <div className="absolute top-2 left-2 z-20">
            <Badge className={template.badgeClass}>
              {card.sport}
            </Badge>
          </div>
          
          {/* Action buttons */}
          <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
            <Button
              size="sm"
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditDialogOpen(true);
              }}
              className="gap-1"
            >
              <Edit className="h-3 w-3" />
              Edit
            </Button>
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  className="gap-1"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Card</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{card.playerName}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={deleteCardMutation.isPending}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {deleteCardMutation.isPending ? 'Deleting...' : 'Delete'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <CardContent className="p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-lg line-clamp-1">{card.playerName}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1">
              {card.year.toString()} {card.set}
            </p>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Purchase:</span>
            <span className="font-medium">{formatCurrency(card.purchasePrice)}</span>
          </div>

          {isSold ? (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Sold:</span>
                <span className="font-medium">{formatCurrency(card.soldPrice!)}</span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2 border-t">
                <span className="text-muted-foreground">Profit/Loss:</span>
                <span className={`font-semibold flex items-center gap-1 ${profitColorClass}`}>
                  {isProfit ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  {formatCurrency(Math.abs(profit!))}
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center text-sm pt-2 border-t">
              <span className="text-muted-foreground italic">Not sold</span>
            </div>
          )}

          {card.tags && card.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-2 border-t">
              {card.tags.slice(0, 3).map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {card.tags.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{card.tags.length - 3}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <CardFormDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        cardId={cardId}
        initialData={card}
      />
    </>
  );
}
