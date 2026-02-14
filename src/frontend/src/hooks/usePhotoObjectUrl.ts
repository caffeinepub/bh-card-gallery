import { useEffect, useState } from 'react';
import { createPhotoBlob } from '../utils/image';

/**
 * Hook to create and manage blob URLs for card photos with proper cleanup
 */
export function usePhotoObjectUrl(photo: Uint8Array | null | undefined): string | null {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    // Clean up previous URL
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      setObjectUrl(null);
    }

    // Create new URL if photo exists
    if (photo && photo.length > 0) {
      try {
        const blob = createPhotoBlob(photo);
        const url = URL.createObjectURL(blob);
        setObjectUrl(url);
      } catch (error) {
        console.error('Failed to create object URL:', error);
        setObjectUrl(null);
      }
    }

    // Cleanup on unmount or photo change
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [photo]);

  return objectUrl;
}
