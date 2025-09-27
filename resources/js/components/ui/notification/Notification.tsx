import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Alert from '../alert/Alert';

interface NotificationProps {
  type: 'success' | 'error';
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

export default function Notification({ 
  type, 
  message, 
  isVisible, 
  onClose
}: NotificationProps) {
  const { t } = useTranslation();
  const [isShowing, setIsShowing] = useState(isVisible);

  // Update showing state when visibility changes
  if (isVisible && !isShowing) {
    setIsShowing(true);
  }

  if (!isVisible) return null;

  const handleClose = () => {
    setIsShowing(false);
    setTimeout(onClose, 300); // Wait for fade out animation
  };

  // Map our notification type to Alert variant
  const alertVariant = type === 'success' ? 'success' : 'error';
  
  // Get appropriate title based on type
  const getTitle = () => {
    if (type === 'success') {
      return t('messages.success.title', 'Success');
    } else {
      return t('messages.error.title', 'Error');
    }
  };
  
  // Translate message if it's a key
  const translatedMessage = message.startsWith('messages.') ? t(message) : message;

  const visibilityClasses = isShowing ? "opacity-100" : "opacity-0";

  return (
    <div className={`transform transition-all duration-300 ${visibilityClasses}`}>
      <Alert
        variant={alertVariant}
        title={getTitle()}
        message={translatedMessage}
        showLink={false}
        onClose={handleClose}
      />
    </div>
  );
} 