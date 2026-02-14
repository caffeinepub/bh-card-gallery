import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Upload, X, Check } from 'lucide-react';
import { toast } from 'sonner';
import { validateImageFile } from '../utils/image';
import { usePhotoObjectUrl } from '../hooks/usePhotoObjectUrl';
import { autoCropAndResize } from '../utils/autoCropResize';

interface CardPhotoUploaderProps {
  photo: Uint8Array | null;
  onPhotoChange: (photo: Uint8Array | null) => void;
}

export default function CardPhotoUploader({
  photo,
  onPhotoChange,
}: CardPhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [autoCropEnabled, setAutoCropEnabled] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewImage, setPreviewImage] = useState<Uint8Array | null>(null);
  const [originalImage, setOriginalImage] = useState<Uint8Array | null>(null);
  const [imageError, setImageError] = useState(false);

  // Use hook for both preview and saved photo
  const previewUrl = usePhotoObjectUrl(previewImage);
  const photoUrl = usePhotoObjectUrl(photo);
  
  const displayUrl = previewUrl || photoUrl;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    // Reset input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    if (!file) return;

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast.error(validation.error || 'Invalid image file');
      return;
    }

    setIsProcessing(true);
    setImageError(false);

    try {
      // Read original file
      const arrayBuffer = await file.arrayBuffer();
      const originalData = new Uint8Array(arrayBuffer);
      setOriginalImage(originalData);

      if (autoCropEnabled) {
        // Process with auto-crop/resize
        try {
          const processedData = await autoCropAndResize(file);
          setPreviewImage(processedData);
          toast.success('Image processed successfully. Review the preview below.');
        } catch (error: any) {
          console.error('Auto-crop/resize failed:', error);
          toast.error(`Image processing failed: ${error?.message || 'Unknown error'}`);
          setOriginalImage(null);
          setPreviewImage(null);
        }
      } else {
        // Use original
        setPreviewImage(originalData);
        toast.success('Image loaded successfully.');
      }
    } catch (error: any) {
      console.error('Failed to read image file:', error);
      toast.error(`Failed to read image: ${error?.message || 'Unknown error'}`);
      setOriginalImage(null);
      setPreviewImage(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmPhoto = () => {
    if (previewImage) {
      onPhotoChange(previewImage);
      setPreviewImage(null);
      setOriginalImage(null);
      setImageError(false);
      toast.success('Photo ready to save with card');
    }
  };

  const handleCancelPreview = () => {
    setPreviewImage(null);
    setOriginalImage(null);
    setImageError(false);
  };

  const handleRemove = () => {
    onPhotoChange(null);
    setPreviewImage(null);
    setOriginalImage(null);
    setImageError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const showPreviewActions = previewImage && !photo;

  return (
    <div className="space-y-3">
      <Label>Card Photo</Label>
      
      {/* Auto-crop toggle */}
      <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
        <div className="space-y-0.5">
          <Label htmlFor="auto-crop" className="text-sm font-medium cursor-pointer">
            Auto-crop and resize
          </Label>
          <p className="text-xs text-muted-foreground">
            Automatically crop to 3:4 aspect ratio and optimize size
          </p>
        </div>
        <Switch
          id="auto-crop"
          checked={autoCropEnabled}
          onCheckedChange={setAutoCropEnabled}
        />
      </div>

      <div className="border-2 border-dashed border-border rounded-lg p-4">
        {displayUrl && !imageError ? (
          <div className="space-y-3">
            <div className="relative">
              <img
                src={displayUrl}
                alt="Card preview"
                className="w-full max-w-xs mx-auto rounded-lg"
                onError={handleImageError}
              />
            </div>
            
            {showPreviewActions ? (
              <div className="flex gap-2 justify-center">
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={handleConfirmPhoto}
                  className="gap-1"
                >
                  <Check className="h-4 w-4" />
                  Use This Photo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancelPreview}
                  className="gap-1"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex gap-2 justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1"
                >
                  <Upload className="h-4 w-4" />
                  Change Photo
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleRemove}
                  className="gap-1"
                >
                  <X className="h-4 w-4" />
                  Remove
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            {imageError ? (
              <div className="space-y-3">
                <p className="text-sm text-destructive">Failed to load image</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Try Another Image
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                {isProcessing ? 'Processing...' : 'Upload Photo'}
              </Button>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              PNG or JPEG, max 10MB
            </p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    </div>
  );
}
