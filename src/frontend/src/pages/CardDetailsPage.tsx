import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetCard, useDeleteCard } from '../hooks/useQueries';
import AppLayout from '../components/AppLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { ArrowLeft, Edit, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatDate, calculateProfit } from '../utils/cardCalculations';
import { usePhotoObjectUrl } from '../hooks/usePhotoObjectUrl';
import { getSportCardTemplate } from '../utils/sportCardTemplate';
import { getProfitLossColorClass } from '../utils/profitLossStyle';
import { useState } from 'react';
import CardFormDialog from '../components/CardFormDialog';
import { toast } from 'sonner';
import { CardId } from '../backend';

export default function CardDetailsPage() {
  const { cardId: cardIdParam } = useParams({ strict: false });
  const navigate = useNavigate();
  const cardId: CardId | undefined = cardIdParam ? BigInt(cardIdParam) : undefined;
  const { data: card, isLoading } = useGetCard(cardId);
  const deleteCardMutation = useDeleteCard();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageUrl = usePhotoObjectUrl(card?.photo);

  const handleDelete = async () => {
    if (!cardId) return;
    
    try {
      await deleteCardMutation.mutateAsync(cardId);
      toast.success('Card deleted successfully');
      navigate({ to: '/' });
    } catch (error: any) {
      console.error('Failed to delete card:', error);
      const errorMessage = error?.message || 'Failed to delete card. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleImageError = () => {
    setImageError(true);
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading card details...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!card || !cardId) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Card not found</p>
          <Button onClick={() => navigate({ to: '/' })} className="mt-4">
            Back to Collection
          </Button>
        </div>
      </AppLayout>
    );
  }

  const template = getSportCardTemplate(card.sport);
  const isSold = card.soldPrice !== undefined;
  const profit = isSold ? calculateProfit(card.purchasePrice, card.soldPrice!) : null;
  const profitColorClass = profit !== null ? getProfitLossColorClass(profit) : '';
  const isProfit = profit !== null && profit >= 0;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: '/' })}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Collection
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(true)}
              className="gap-2"
            >
              <Edit className="h-4 w-4" />
              Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Card</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this card? This action cannot be
                    undone.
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Card Image */}
          <div className="space-y-4">
            <div className="aspect-[3/4] relative overflow-hidden rounded-lg bg-muted">
              <div
                className="absolute inset-0 z-0 opacity-20"
                style={{
                  backgroundImage: `url(${template.frameImage})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
              {imageUrl && !imageError ? (
                <div className="relative z-10 w-full h-full p-6">
                  <div className={`w-full h-full rounded-lg overflow-hidden border-4 ${template.borderClass}`}>
                    <img
                      src={imageUrl}
                      alt={card.playerName}
                      className="w-full h-full object-cover"
                      onError={handleImageError}
                    />
                  </div>
                </div>
              ) : (
                <div className="relative z-10 w-full h-full flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <p>{imageError ? 'Image failed to load' : 'No image available'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-2">
                <h1 className="text-3xl font-bold">{card.playerName}</h1>
                <Badge className={template.badgeClass}>{card.sport}</Badge>
              </div>
              <p className="text-xl text-muted-foreground">
                {card.year.toString()} {card.set}
              </p>
            </div>

            <div className="space-y-4 border-t pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Team</p>
                  <p className="font-medium">{card.team}</p>
                </div>
                {card.cardNumber && (
                  <div>
                    <p className="text-sm text-muted-foreground">Card Number</p>
                    <p className="font-medium">{card.cardNumber}</p>
                  </div>
                )}
                {card.condition && (
                  <div>
                    <p className="text-sm text-muted-foreground">Condition/Grade</p>
                    <p className="font-medium">{card.condition}</p>
                  </div>
                )}
                {card.dateAcquired && (
                  <div>
                    <p className="text-sm text-muted-foreground">Date Acquired</p>
                    <p className="font-medium">{formatDate(card.dateAcquired)}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <h2 className="text-lg font-semibold">Financial Details</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Purchase Price</span>
                  <span className="font-semibold text-lg">
                    {formatCurrency(card.purchasePrice)}
                  </span>
                </div>

                {isSold ? (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Sold Price</span>
                      <span className="font-semibold text-lg">
                        {formatCurrency(card.soldPrice!)}
                      </span>
                    </div>
                    {card.dateSold && (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Date Sold</span>
                        <span className="font-medium">{formatDate(card.dateSold)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center pt-3 border-t">
                      <span className="text-muted-foreground">Profit/Loss</span>
                      <span
                        className={`font-bold text-xl flex items-center gap-2 ${profitColorClass}`}
                      >
                        {isProfit ? (
                          <TrendingUp className="h-5 w-5" />
                        ) : (
                          <TrendingDown className="h-5 w-5" />
                        )}
                        {formatCurrency(Math.abs(profit!))}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-center items-center py-4 border-t">
                    <span className="text-muted-foreground italic">Not sold</span>
                  </div>
                )}
              </div>
            </div>

            {card.notes && (
              <div className="space-y-2 border-t pt-4">
                <h2 className="text-lg font-semibold">Notes</h2>
                <p className="text-muted-foreground whitespace-pre-wrap">{card.notes}</p>
              </div>
            )}

            {card.tags && card.tags.length > 0 && (
              <div className="space-y-2 border-t pt-4">
                <h2 className="text-lg font-semibold">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {card.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CardFormDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        cardId={cardId}
        initialData={card}
      />
    </AppLayout>
  );
}
