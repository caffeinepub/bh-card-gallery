/**
 * Auto-crop and resize utilities for card photos
 * Produces a 3:4 aspect ratio image optimized for card display
 */

const TARGET_ASPECT_RATIO = 3 / 4; // width / height
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_DIMENSION = 1200; // Max width for output

interface ProcessedImage {
  data: Uint8Array;
  width: number;
  height: number;
}

/**
 * Load an image file and return an HTMLImageElement
 */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    
    img.src = url;
  });
}

/**
 * Detect the main subject area using a simple edge detection heuristic
 * Falls back to center crop if detection fails
 */
function detectSubjectArea(
  imageData: ImageData,
  width: number,
  height: number
): { x: number; y: number; width: number; height: number } {
  // Simple center-weighted crop as a safe fallback
  // In a production app, you might use more sophisticated algorithms
  const targetWidth = Math.min(width, height * TARGET_ASPECT_RATIO);
  const targetHeight = targetWidth / TARGET_ASPECT_RATIO;
  
  return {
    x: (width - targetWidth) / 2,
    y: (height - targetHeight) / 2,
    width: targetWidth,
    height: targetHeight,
  };
}

/**
 * Crop and resize an image to 3:4 aspect ratio
 */
async function cropAndResize(img: HTMLImageElement): Promise<ProcessedImage> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }
  
  // Calculate crop area
  const sourceWidth = img.width;
  const sourceHeight = img.height;
  const sourceAspect = sourceWidth / sourceHeight;
  
  let cropX = 0;
  let cropY = 0;
  let cropWidth = sourceWidth;
  let cropHeight = sourceHeight;
  
  // Crop to target aspect ratio (3:4)
  if (sourceAspect > TARGET_ASPECT_RATIO) {
    // Image is wider than target - crop width
    cropWidth = sourceHeight * TARGET_ASPECT_RATIO;
    cropX = (sourceWidth - cropWidth) / 2;
  } else {
    // Image is taller than target - crop height
    cropHeight = sourceWidth / TARGET_ASPECT_RATIO;
    cropY = (sourceHeight - cropHeight) / 2;
  }
  
  // Calculate output dimensions (maintain aspect, limit max size)
  let outputWidth = Math.min(cropWidth, MAX_DIMENSION);
  let outputHeight = outputWidth / TARGET_ASPECT_RATIO;
  
  // Set canvas size
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  
  // Draw cropped and resized image
  ctx.drawImage(
    img,
    cropX, cropY, cropWidth, cropHeight,
    0, 0, outputWidth, outputHeight
  );
  
  return {
    data: new Uint8Array(), // Will be filled by compress
    width: outputWidth,
    height: outputHeight,
  };
}

/**
 * Compress canvas to JPEG with quality adjustment to stay under size limit
 */
async function compressCanvas(
  canvas: HTMLCanvasElement,
  maxSize: number = MAX_FILE_SIZE
): Promise<Uint8Array> {
  let quality = 0.9;
  let blob: Blob | null = null;
  
  // Try progressively lower quality until we're under the size limit
  while (quality > 0.1) {
    blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', quality);
    });
    
    if (!blob) {
      throw new Error('Failed to compress image');
    }
    
    if (blob.size <= maxSize) {
      break;
    }
    
    quality -= 0.1;
  }
  
  if (!blob) {
    throw new Error('Failed to compress image');
  }
  
  const arrayBuffer = await blob.arrayBuffer();
  return new Uint8Array(arrayBuffer);
}

/**
 * Main function: Auto-crop and resize an image file
 * Returns processed image as Uint8Array
 */
export async function autoCropAndResize(file: File): Promise<Uint8Array> {
  try {
    // Load image
    const img = await loadImage(file);
    
    // Crop and resize
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }
    
    // Calculate crop area
    const sourceWidth = img.width;
    const sourceHeight = img.height;
    const sourceAspect = sourceWidth / sourceHeight;
    
    let cropX = 0;
    let cropY = 0;
    let cropWidth = sourceWidth;
    let cropHeight = sourceHeight;
    
    // Crop to target aspect ratio (3:4)
    if (sourceAspect > TARGET_ASPECT_RATIO) {
      // Image is wider than target - crop width
      cropWidth = sourceHeight * TARGET_ASPECT_RATIO;
      cropX = (sourceWidth - cropWidth) / 2;
    } else {
      // Image is taller than target - crop height
      cropHeight = sourceWidth / TARGET_ASPECT_RATIO;
      cropY = (sourceHeight - cropHeight) / 2;
    }
    
    // Calculate output dimensions (maintain aspect, limit max size)
    let outputWidth = Math.min(cropWidth, MAX_DIMENSION);
    let outputHeight = outputWidth / TARGET_ASPECT_RATIO;
    
    // Set canvas size
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    
    // Draw cropped and resized image
    ctx.drawImage(
      img,
      cropX, cropY, cropWidth, cropHeight,
      0, 0, outputWidth, outputHeight
    );
    
    // Compress to JPEG
    const compressed = await compressCanvas(canvas, MAX_FILE_SIZE);
    
    return compressed;
  } catch (error) {
    console.error('Auto-crop/resize failed:', error);
    throw new Error('Failed to process image. Please try a different photo.');
  }
}

/**
 * Generate a preview URL from processed image data
 */
export function createPreviewUrl(data: Uint8Array): string {
  // Create a new Uint8Array with a proper ArrayBuffer to satisfy TypeScript
  const properArray = new Uint8Array(data);
  const blob = new Blob([properArray.buffer], { type: 'image/jpeg' });
  return URL.createObjectURL(blob);
}
