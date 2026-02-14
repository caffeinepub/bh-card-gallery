/**
 * Normalizes a tag by trimming whitespace and converting to lowercase
 */
export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase();
}

/**
 * Validates a tag - must be non-empty after trimming
 */
export function isValidTag(tag: string): boolean {
  return tag.trim().length > 0;
}

/**
 * Removes duplicate tags (case-insensitive) from an array
 */
export function dedupeTagsCaseInsensitive(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  
  for (const tag of tags) {
    const normalized = normalizeTag(tag);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(tag.trim()); // Keep original casing
    }
  }
  
  return result;
}

/**
 * Checks if a tag already exists in the list (case-insensitive)
 */
export function tagExists(tag: string, existingTags: string[]): boolean {
  const normalized = normalizeTag(tag);
  return existingTags.some(t => normalizeTag(t) === normalized);
}
