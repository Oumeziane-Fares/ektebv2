import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import Button from './Button';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

interface CropVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  videoKey: string;
  onSave: (croppedVideoPath: string, videoKey: string) => void;
}

const CropVideoModal: React.FC<CropVideoModalProps> = ({
  isOpen,
  onClose,
  videoUrl,
  videoKey,
  onSave,
}) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [crop, setCrop] = useState<Crop>({
    unit: '%',
    width: 50,
    height: 50,
    x: 25,
    y: 25
  });
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const [videoSnapshot, setVideoSnapshot] = useState<string>('');
  const [videoDimensions, setVideoDimensions] = useState({ width: 0, height: 0 });
  const [snapshotDimensions, setSnapshotDimensions] = useState({ width: 0, height: 0 });
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  // Get proxy URL to avoid CORS issues
  const proxyUrl = videoUrl.includes('s3.') 
    ? `/api/proxy-video?url=${encodeURIComponent(videoUrl)}`
    : videoUrl;

  // Capture video frame as image when loaded
  const captureVideoFrame = () => {
    if (!videoRef.current) return;
    
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Store original video dimensions for accurate cropping
    setVideoDimensions({
      width: video.videoWidth,
      height: video.videoHeight
    });
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Draw the video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Create high quality JPEG
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      
      console.log(`Captured video frame: ${video.videoWidth}x${video.videoHeight}`);
      setVideoSnapshot(dataUrl);
      
      // Save snapshot dimensions for accurate crop calculation
      setSnapshotDimensions({
        width: canvas.width,
        height: canvas.height
      });
    }
  };

  // Handle video metadata loaded
  const handleVideoLoaded = () => {
    if (videoRef.current) {
      // Capture a frame after a short delay to ensure video is ready
      setTimeout(() => {
        captureVideoFrame();
      }, 100);
    }
  };

  // Function to crop the video
  const cropVideo = async () => {
    if (!completedCrop || !videoDimensions.width) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      if (!imgRef.current) {
        console.error('Image reference not available');
        return;
      }
      
      const img = imgRef.current;
      
      // Calculate scale factors between snapshot and actual video dimensions
      const scaleX = videoDimensions.width / snapshotDimensions.width;
      const scaleY = videoDimensions.height / snapshotDimensions.height;
      
      // Get the actual dimensions of the image as displayed
      const displayedWidth = img.width;
      const displayedHeight = img.height;
      
      // Calculate scaling factors between displayed image and snapshot size
      const imageScaleX = snapshotDimensions.width / displayedWidth;
      const imageScaleY = snapshotDimensions.height / displayedHeight;
      
      console.log('Image displayed size:', displayedWidth, displayedHeight);
      console.log('Snapshot dimensions:', snapshotDimensions.width, snapshotDimensions.height);
      console.log('Video dimensions:', videoDimensions.width, videoDimensions.height);
      console.log('Scale factors:', scaleX, scaleY);
      console.log('Image scale factors:', imageScaleX, imageScaleY);
      console.log('Raw crop:', completedCrop);
      
      // Convert crop coordinates to actual video coordinates
      const actualCrop = {
        x: Math.round(completedCrop.x * imageScaleX * scaleX),
        y: Math.round(completedCrop.y * imageScaleY * scaleY),
        width: Math.round(completedCrop.width * imageScaleX * scaleX),
        height: Math.round(completedCrop.height * imageScaleY * scaleY)
      };
      
      console.log('Converted crop:', actualCrop);
      
      // Ensure the crop remains within video bounds
      const finalCrop = {
        x: Math.max(0, actualCrop.x),
        y: Math.max(0, actualCrop.y),
        width: Math.min(videoDimensions.width - actualCrop.x, actualCrop.width),
        height: Math.min(videoDimensions.height - actualCrop.y, actualCrop.height)
      };
      
      console.log('Final crop:', finalCrop);
      
      // استخدم معرف الفيديو من المفتاح
      // videoKey هو معرف الفيديو الذي تم تمريره للمكوّن
      const videoId = videoKey;
      
      console.log('Video ID from component props:', videoId);
      
      // Prepare form data with video URL and crop parameters
      const formData = new FormData();
      formData.append('video_url', videoUrl);
      formData.append('video_id', videoId || '');
      formData.append('crop_x', finalCrop.x.toString());
      formData.append('crop_y', finalCrop.y.toString());
      formData.append('crop_width', finalCrop.width.toString());
      formData.append('crop_height', finalCrop.height.toString());
      formData.append('video_width', videoDimensions.width.toString());
      formData.append('video_height', videoDimensions.height.toString());
      
      // Important: Add CSRF token for Laravel
      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      if (csrf) {
        formData.append('_token', csrf);
      }
      
      // Configure axios with CSRF token
      axios.defaults.headers.common['X-CSRF-TOKEN'] = csrf || '';
      axios.defaults.withCredentials = true;
      
      // Send to the server for processing - using direct path
      console.log('Sending request to /videos/crop with CSRF token:', csrf);
      const response = await axios.post('/videos/crop', formData, {
        headers: {
          'X-CSRF-TOKEN': csrf || '',
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json'
        }
      });
      
      if (response.data.success) {
        // Pass the path of the cropped video back to the parent component
        onSave(response.data.path, videoKey);
        onClose();
      } else {
        console.error('Error cropping video:', response.data.message);
        alert('Error cropping video: ' + response.data.message);
      }
    } catch (error: any) {
      console.error('Error cropping video:', error);
      alert('Error cropping video: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  // Load video when modal opens
  useEffect(() => {
    if (isOpen && videoRef.current) {
      videoRef.current.src = proxyUrl;
      videoRef.current.load();
    }
  }, [isOpen, proxyUrl]);

  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-999 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full mx-4 overflow-hidden shadow-xl">
        <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-medium text-gray-900 dark:text-white">
            {t('videos.cropVideo')}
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
          <div className="mb-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t('videos.cropInstructions')}
            </p>
          </div>
          
          {/* Hidden video element */}
          <video 
            ref={videoRef}
            className="hidden"
            onLoadedMetadata={handleVideoLoaded}
            crossOrigin="anonymous"
          />
          
          {/* Crop area with video snapshot */}
          {videoSnapshot ? (
            <div className="mb-6 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-auto text-center" 
              style={{ maxHeight: '500px' }}>
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={undefined}
                className="mx-auto"
              >
                <img
                  ref={imgRef}
                  src={videoSnapshot}
                  alt="Video frame"
                  className="mx-auto"
                  style={{ 
                    maxHeight: '400px', 
                    maxWidth: '100%', 
                    objectFit: 'contain' 
                  }}
                  onLoad={(e) => {
                    // Store natural dimensions when image loads
                    const img = e.currentTarget;
                    console.log(`Image loaded: ${img.naturalWidth}x${img.naturalHeight}`);
                  }}
                />
              </ReactCrop>
            </div>
          ) : (
            <div className="mb-6 bg-gray-100 dark:bg-gray-700 rounded-lg p-20 text-center">
              <div className="text-gray-500 dark:text-gray-400">
                {t('common.loading')}...
              </div>
            </div>
          )}
          
          {/* Crop info */}
          {completedCrop && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-sm">
              <div>
                <span className="block text-gray-500">X: </span>
                <span>{Math.round(completedCrop.x)}</span>
              </div>
              <div>
                <span className="block text-gray-500">Y: </span>
                <span>{Math.round(completedCrop.y)}</span>
              </div>
              <div>
                <span className="block text-gray-500">Width: </span>
                <span>{Math.round(completedCrop.width)}</span>
              </div>
              <div>
                <span className="block text-gray-500">Height: </span>
                <span>{Math.round(completedCrop.height)}</span>
              </div>
            </div>
          )}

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
              onClick={cropVideo}
              disabled={isLoading || !completedCrop?.width || !completedCrop?.height}
            >
              {isLoading ? t('common.processing') : t('videos.cropVideo')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CropVideoModal;