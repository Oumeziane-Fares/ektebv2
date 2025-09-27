import React, { useState, useRef } from 'react';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import Button from './Button';
import { useTranslation } from 'react-i18next';

interface CropImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageKey: string;
  onSave: (croppedImageBlob: Blob, imageKey: string) => void;
}

const CropImageModal: React.FC<CropImageModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  imageKey,
  onSave,
}) => {
  const { t } = useTranslation();
  const [crop, setCrop] = useState<Crop>({
    unit: '%',
    width: 50,
    height: 50,
    x: 25,
    y: 25
  });
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  
  // Get proxy URL to avoid CORS issues
  const proxyUrl = imageUrl.includes('s3.') 
    ? `/api/proxy-image?url=${encodeURIComponent(imageUrl)}`
    : imageUrl;

  // Function to get the cropped image and add it as a new cover
  const getCroppedImage = () => {
    if (!completedCrop || !imgRef.current) {
      return;
    }
    
    setIsLoading(true);
    
    const image = imgRef.current;
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      setIsLoading(false);
      return;
    }
    
    // Set canvas size to crop size with proper scaling
    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;
    
    // Draw the cropped image onto the canvas with proper scaling
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY
    );
    
    // Convert canvas to blob
    canvas.toBlob(
      (blob) => {
        if (blob) {
          // Pass the blob to the parent component to handle it
          onSave(blob, imageKey);
        }
        setIsLoading(false);
        onClose();
      },
      'image/jpeg',
      0.95
    );
  };

  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-999 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full mx-4 overflow-hidden shadow-xl">
        <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-medium text-gray-900 dark:text-white">
            {t('videos.cropCoverImage')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {/* Crop container */}
          <div className="mb-6 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-auto text-center" 
            style={{ maxHeight: '500px' }}>
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={undefined} // No fixed aspect ratio
              className="mx-auto"
            >
              <img
                ref={imgRef}
                src={proxyUrl}
                alt={t('videos.coverToCrop')}
                crossOrigin="anonymous"
                className="mx-auto"
                style={{ 
                  maxHeight: '400px', 
                  maxWidth: '100%', 
                  objectFit: 'contain' 
                }}
              />
            </ReactCrop>
          </div>


          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              {t('common.cancel')}
            </Button>
            <Button
              variant="primary"
              onClick={getCroppedImage}
              disabled={isLoading || !completedCrop?.width || !completedCrop?.height}
            >
              {isLoading ? t('common.processing') : t('videos.saveCroppedImage')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CropImageModal;