/**
 * Detect MIME type from byte signature
 */
export function detectMimeType(bytes: Uint8Array): string {
  // Check PNG signature (89 50 4E 47)
  if (bytes.length >= 4 && 
      bytes[0] === 0x89 && 
      bytes[1] === 0x50 && 
      bytes[2] === 0x4E && 
      bytes[3] === 0x47) {
    return 'image/png';
  }
  
  // Check JPEG signature (FF D8 FF)
  if (bytes.length >= 3 && 
      bytes[0] === 0xFF && 
      bytes[1] === 0xD8 && 
      bytes[2] === 0xFF) {
    return 'image/jpeg';
  }
  
  // Default fallback to JPEG
  return 'image/jpeg';
}

/**
 * Create a Blob from photo bytes with detected MIME type
 */
export function createPhotoBlob(photo: Uint8Array): Blob {
  const mimeType = detectMimeType(photo);
  // Create a new Uint8Array to ensure proper ArrayBuffer type
  const bytes = new Uint8Array(photo);
  return new Blob([bytes], { type: mimeType });
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'File must be an image' };
  }

  // Check file size (max 5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: 'Image size must be less than 5MB' };
  }

  // Check file format
  const allowedFormats = ['image/jpeg', 'image/jpg', 'image/png'];
  if (!allowedFormats.includes(file.type)) {
    return { valid: false, error: 'Only JPEG and PNG formats are supported' };
  }

  return { valid: true };
}

/**
 * Read a file as ArrayBuffer and return Uint8Array
 */
export async function readFileAsUint8Array(file: File): Promise<Uint8Array> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    return new Uint8Array(arrayBuffer);
  } catch (error) {
    console.error('Failed to read file:', error);
    throw new Error('Failed to read image file. Please try again.');
  }
}
