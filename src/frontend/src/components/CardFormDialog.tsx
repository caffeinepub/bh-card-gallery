import { useState, useEffect } from 'react';
import { useAddCard, useUpdateCard, useAddCardPhoto, useRemoveCardPhoto } from '../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { X, Plus } from 'lucide-react';
import CardPhotoUploader from './CardPhotoUploader';
import { Card, CardId } from '../backend';
import { isValidTag, tagExists, dedupeTagsCaseInsensitive } from '../utils/tags';

interface CardFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cardId?: CardId;
  initialData?: Card;
}

// Special marker to indicate explicit photo removal
const PHOTO_REMOVED = 'REMOVED' as const;
type PhotoState = Uint8Array | null | typeof PHOTO_REMOVED;

export default function CardFormDialog({
  open,
  onOpenChange,
  cardId,
  initialData,
}: CardFormDialogProps) {
  const isEdit = cardId !== undefined && initialData !== undefined;
  const addCardMutation = useAddCard();
  const updateCardMutation = useUpdateCard();
  const addCardPhotoMutation = useAddCardPhoto();
  const removeCardPhotoMutation = useRemoveCardPhoto();

  const [formData, setFormData] = useState({
    playerName: '',
    year: '',
    set: '',
    team: '',
    cardNumber: '',
    condition: '',
    purchasePrice: '',
    dateAcquired: '',
    soldPrice: '',
    dateSold: '',
    notes: '',
    sport: '',
  });

  const [photo, setPhoto] = useState<PhotoState>(null);
  const [initialPhoto, setInitialPhoto] = useState<Uint8Array | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (isEdit && initialData) {
      setFormData({
        playerName: initialData.playerName,
        year: initialData.year.toString(),
        set: initialData.set,
        team: initialData.team,
        cardNumber: initialData.cardNumber || '',
        condition: initialData.condition || '',
        purchasePrice: initialData.purchasePrice.toString(),
        dateAcquired: initialData.dateAcquired || '',
        soldPrice: initialData.soldPrice?.toString() || '',
        dateSold: initialData.dateSold || '',
        notes: initialData.notes || '',
        sport: initialData.sport,
      });
      const initPhoto = initialData.photo || null;
      setPhoto(initPhoto);
      setInitialPhoto(initPhoto);
      setTags(initialData.tags || []);
    } else {
      setFormData({
        playerName: '',
        year: '',
        set: '',
        team: '',
        cardNumber: '',
        condition: '',
        purchasePrice: '',
        dateAcquired: '',
        soldPrice: '',
        dateSold: '',
        notes: '',
        sport: '',
      });
      setPhoto(null);
      setInitialPhoto(null);
      setTags([]);
    }
    setTagInput('');
  }, [isEdit, initialData, open]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    
    if (!trimmedTag) {
      return;
    }

    if (!isValidTag(trimmedTag)) {
      toast.error('Tag must be 1-30 characters and contain only letters, numbers, spaces, and hyphens');
      return;
    }

    if (tagExists(trimmedTag, tags)) {
      toast.error('This tag already exists (case-insensitive)');
      return;
    }

    setTags((prev) => [...prev, trimmedTag]);
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  };

  const handlePhotoChange = (newPhoto: Uint8Array | null) => {
    if (newPhoto === null && isEdit && initialPhoto !== null) {
      // User explicitly removed an existing photo
      setPhoto(PHOTO_REMOVED);
    } else {
      setPhoto(newPhoto);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.playerName || !formData.year || !formData.set || !formData.team || !formData.purchasePrice || !formData.sport) {
      toast.error('Please fill in all required fields');
      return;
    }

    const yearNum = parseInt(formData.year);
    if (isNaN(yearNum) || yearNum < 1800 || yearNum > new Date().getFullYear() + 1) {
      toast.error('Please enter a valid year');
      return;
    }

    const purchasePrice = parseFloat(formData.purchasePrice);
    if (isNaN(purchasePrice) || purchasePrice < 0) {
      toast.error('Please enter a valid purchase price');
      return;
    }

    const soldPrice = formData.soldPrice ? parseFloat(formData.soldPrice) : undefined;
    if (formData.soldPrice && (isNaN(soldPrice!) || soldPrice! < 0)) {
      toast.error('Please enter a valid sold price');
      return;
    }

    const dedupedTags = dedupeTagsCaseInsensitive(tags);

    // Card data without photo (photo is handled separately)
    const cardData: Omit<Card, 'photo'> = {
      playerName: formData.playerName,
      year: BigInt(yearNum),
      set: formData.set,
      team: formData.team,
      cardNumber: formData.cardNumber || undefined,
      condition: formData.condition || undefined,
      purchasePrice,
      dateAcquired: formData.dateAcquired || undefined,
      soldPrice,
      dateSold: formData.dateSold || undefined,
      notes: formData.notes || undefined,
      sport: formData.sport,
      tags: dedupedTags,
    };

    try {
      let targetCardId: CardId;

      if (isEdit && cardId !== undefined) {
        // Update existing card (without photo)
        await updateCardMutation.mutateAsync({ 
          cardId, 
          card: { ...cardData, photo: undefined } as Card 
        });
        targetCardId = cardId;
      } else {
        // Create new card (without photo)
        targetCardId = await addCardMutation.mutateAsync(cardData);
      }

      // Handle photo changes
      if (photo === PHOTO_REMOVED) {
        // User explicitly removed the photo
        try {
          await removeCardPhotoMutation.mutateAsync(targetCardId);
        } catch (error: any) {
          console.error('Failed to remove photo:', error);
          toast.error(`Photo removal failed: ${error?.message || 'Unknown error'}`);
          return; // Don't close dialog on photo error
        }
      } else if (photo && photo instanceof Uint8Array) {
        // User added or changed the photo
        const photoChanged = !initialPhoto || 
          photo.length !== initialPhoto.length ||
          !photo.every((byte, i) => byte === initialPhoto[i]);

        if (photoChanged) {
          try {
            await addCardPhotoMutation.mutateAsync({ cardId: targetCardId, photo });
          } catch (error: any) {
            console.error('Failed to upload photo:', error);
            toast.error(`Photo upload failed: ${error?.message || 'Unknown error'}`);
            return; // Don't close dialog on photo error
          }
        }
      }

      // Success - all operations completed
      toast.success(isEdit ? 'Card updated successfully' : 'Card added successfully');
      onOpenChange(false);
    } catch (error: any) {
      console.error('Failed to save card:', error);
      const errorMessage = error?.message || 'Failed to save card. Please try again.';
      toast.error(errorMessage);
    }
  };

  const isSaving = addCardMutation.isPending || 
                   updateCardMutation.isPending || 
                   addCardPhotoMutation.isPending || 
                   removeCardPhotoMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Card' : 'Add New Card'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the details of your card' : 'Add a new card to your collection'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="playerName">Player Name *</Label>
              <Input
                id="playerName"
                name="playerName"
                value={formData.playerName}
                onChange={handleInputChange}
                placeholder="e.g., Michael Jordan"
                required
              />
            </div>

            <div>
              <Label htmlFor="year">Year *</Label>
              <Input
                id="year"
                name="year"
                type="number"
                value={formData.year}
                onChange={handleInputChange}
                placeholder="e.g., 1986"
                required
              />
            </div>

            <div>
              <Label htmlFor="sport">Sport *</Label>
              <Input
                id="sport"
                name="sport"
                value={formData.sport}
                onChange={handleInputChange}
                placeholder="e.g., Basketball"
                required
              />
            </div>

            <div>
              <Label htmlFor="set">Set *</Label>
              <Input
                id="set"
                name="set"
                value={formData.set}
                onChange={handleInputChange}
                placeholder="e.g., Fleer"
                required
              />
            </div>

            <div>
              <Label htmlFor="team">Team *</Label>
              <Input
                id="team"
                name="team"
                value={formData.team}
                onChange={handleInputChange}
                placeholder="e.g., Chicago Bulls"
                required
              />
            </div>

            <div>
              <Label htmlFor="cardNumber">Card Number</Label>
              <Input
                id="cardNumber"
                name="cardNumber"
                value={formData.cardNumber}
                onChange={handleInputChange}
                placeholder="e.g., #57"
              />
            </div>

            <div>
              <Label htmlFor="condition">Condition/Grade</Label>
              <Input
                id="condition"
                name="condition"
                value={formData.condition}
                onChange={handleInputChange}
                placeholder="e.g., PSA 10, Mint"
              />
            </div>

            <div>
              <Label htmlFor="purchasePrice">Purchase Price ($) *</Label>
              <Input
                id="purchasePrice"
                name="purchasePrice"
                type="number"
                step="0.01"
                value={formData.purchasePrice}
                onChange={handleInputChange}
                placeholder="e.g., 150.00"
                required
              />
            </div>

            <div>
              <Label htmlFor="dateAcquired">Date Acquired</Label>
              <Input
                id="dateAcquired"
                name="dateAcquired"
                type="date"
                value={formData.dateAcquired}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <Label htmlFor="soldPrice">Sold Price ($)</Label>
              <Input
                id="soldPrice"
                name="soldPrice"
                type="number"
                step="0.01"
                value={formData.soldPrice}
                onChange={handleInputChange}
                placeholder="e.g., 200.00"
              />
            </div>

            <div>
              <Label htmlFor="dateSold">Date Sold</Label>
              <Input
                id="dateSold"
                name="dateSold"
                type="date"
                value={formData.dateSold}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Add any additional notes about this card..."
              rows={3}
            />
          </div>

          <div>
            <Label>Tags</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add a tag..."
              />
              <Button type="button" onClick={handleAddTag} variant="outline" size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <CardPhotoUploader 
            photo={photo === PHOTO_REMOVED ? null : photo} 
            onPhotoChange={handlePhotoChange} 
          />

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
            >
              {isSaving
                ? 'Saving...'
                : isEdit
                ? 'Update Card'
                : 'Add Card'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
