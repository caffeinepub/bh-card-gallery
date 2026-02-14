import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Card, CardId } from '../backend';

// Type for card with its stable ID
export type CardWithId = {
  id: CardId;
  card: Card;
};

export function useGetAllCards() {
  const { actor, isFetching } = useActor();

  return useQuery<CardWithId[]>({
    queryKey: ['cards'],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.getAllCards();
      // Transform backend tuples [CardId, Card] to { id, card } objects
      return result.map(([id, card]) => ({ id, card }));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCard(cardId: bigint | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Card>({
    queryKey: ['card', cardId?.toString()],
    queryFn: async () => {
      if (!actor || cardId === undefined) throw new Error('Actor or cardId not available');
      return actor.getCard(cardId);
    },
    enabled: !!actor && !isFetching && cardId !== undefined,
  });
}

export function useAddCard() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (card: Omit<Card, 'photo'>) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addCard(
        card.playerName,
        card.year,
        card.set,
        card.team,
        card.cardNumber ?? null,
        card.condition ?? null,
        card.purchasePrice,
        card.dateAcquired ?? null,
        card.soldPrice ?? null,
        card.notes ?? null,
        card.sport,
        card.tags,
        card.dateSold ?? null
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });
}

export function useUpdateCard() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ cardId, card }: { cardId: CardId; card: Card }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateCard(cardId, card);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      queryClient.invalidateQueries({ queryKey: ['card', variables.cardId.toString()] });
    },
  });
}

export function useDeleteCard() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (cardId: CardId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteCard(cardId);
    },
    onMutate: async (cardId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['cards'] });

      // Snapshot the previous value
      const previousCards = queryClient.getQueryData<CardWithId[]>(['cards']);

      // Optimistically update to the new value using stable CardId
      if (previousCards) {
        queryClient.setQueryData<CardWithId[]>(
          ['cards'],
          previousCards.filter((item) => item.id !== cardId)
        );
      }

      // Return a context object with the snapshotted value
      return { previousCards };
    },
    onError: (err, cardId, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousCards) {
        queryClient.setQueryData(['cards'], context.previousCards);
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure we're in sync with the server
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });
}

export function useAddCardPhoto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ cardId, photo }: { cardId: CardId; photo: Uint8Array }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addCardPhoto(cardId, photo);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      queryClient.invalidateQueries({ queryKey: ['card', variables.cardId.toString()] });
    },
  });
}

export function useRemoveCardPhoto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (cardId: CardId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeCardPhoto(cardId);
    },
    onSuccess: (_, cardId) => {
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      queryClient.invalidateQueries({ queryKey: ['card', cardId.toString()] });
    },
  });
}

export function useUpdateCardTags() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ cardId, tags }: { cardId: CardId; tags: string[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateCardTags(cardId, tags);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      queryClient.invalidateQueries({ queryKey: ['card', variables.cardId.toString()] });
    },
  });
}
