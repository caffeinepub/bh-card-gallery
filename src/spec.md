# Specification

## Summary
**Goal:** Fix the Add/Edit Card flow so card photos reliably upload/save to the backend and persist/display correctly in the gallery and card details.

**Planned changes:**
- Update `CardFormDialog` submit logic to correctly orchestrate `useAddCard`/`useUpdateCard` with `useAddCardPhoto`/`useRemoveCardPhoto` across all photo cases (add with/without photo; edit unchanged/replaced/removed).
- Ensure photo mutations run at the correct time (e.g., upload only after card creation returns a `CardId`; remove/upload only after successful update).
- Invalidate/refetch the cards list query and the specific card query on success so gallery/details update without manual refresh.
- Improve user-visible error handling for failures during image processing and backend photo upload/remove, surfacing backend error messages when available and avoiding silent “success” states.

**User-visible outcome:** Users can add or edit a card with a photo and reliably see the saved photo in the gallery and after refresh; replacing/removing a photo correctly updates the backend and UI, with clear error messages when something fails.
