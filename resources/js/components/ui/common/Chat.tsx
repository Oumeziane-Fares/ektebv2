import React, { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import Button from './Button';
import Input from './Input';
import { router } from '@inertiajs/react';
import { TelegramIcon, AttachmentIcon } from '@/components/icons';

interface Message {
  id: string;        // Unique message ID
  user_id?: number;  // ID of the user who sent the message
  username: string;  // Display name of the user
  message: string;   // Message content
  timestamp: string; // When the message was sent
  type?: 'text' | 'img'; // Type of message
}

interface ChatProps {
  videoId: number;
  messages: Message[];
  currentUserId?: number; // Add current user ID
}

  const Chat: React.FC<ChatProps> = ({ videoId, messages: initialMessages, currentUserId }) => {
  const { t } = useTranslation();
  // Ensure initialMessages is an array
  const safeInitialMessages = Array.isArray(initialMessages) ? initialMessages : [];
  const [messages, setMessages] = useState<Message[]>(safeInitialMessages);
  const [newMessage, setNewMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Hidden file input handler
  const handleFileClick = () => {
    fileInputRef.current?.click();
  };
  
  // Handle file selection for upload
  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Only allow images
    if (!file.type.startsWith('image/')) {
      alert(t('chat.onlyImagesAllowed'));
      return;
    }
    
    // File size check (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert(t('chat.fileTooLarge'));
      return;
    }
    
    try {
      setUploading(true);
      
      // Create form data to send file
      const formData = new FormData();
      formData.append('image', file);
      
      // Get CSRF token
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
      
      // Send file to server - create URL manually
      const uploadUrl = `/videos/${videoId}/chat-upload-image`;
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': csrfToken,
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: formData
      });
      
      const data = await response.json();
      
      if (data.success && data.messages) {
        // Ensure data.messages is an array before updating state
        const messagesArray = Array.isArray(data.messages) ? data.messages : [];
        setMessages(messagesArray);
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert(t('chat.imageUploadFailed'));
    } finally {
      setUploading(false);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [videoId, t]);


  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    // Save message content before clearing the input
    const messageToSend = newMessage;
    
    // Create a temporary message
    const tempMessage: Message = {
      id: `temp-${Date.now()}`,
      username: 'You', // This will be replaced by server response
      message: messageToSend,
      timestamp: new Date().toISOString(),
    };

    // Optimistically add to UI
    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');

    // Send to server using axios instead of router.post to prevent showing JSON
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    
    // Create URL manually
    const messageUrl = `/videos/${videoId}/add-chat-message`;
    fetch(messageUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfToken,
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({ message: messageToSend })
    })
    .then(response => response.json())
    .then(data => {
      if (data.success && data.messages) {
        // Ensure data.messages is an array
        const messagesArray = Array.isArray(data.messages) ? data.messages : [];
        setMessages(messagesArray);
      }
    })
    .catch(error => {
      console.error('Error sending message:', error);
    });
  };

  // Handle Enter key to send message
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full">

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4 max-h-[400px] min-h-[200px] border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
        {uploading && (

              <p className="mt-2 text-sm">{t('chat.uploadingImage')}</p>

        )}
        {messages && messages.length > 0 ? (
          messages.map((msg, index) => {
            // Check if user is the sender of the message by user_id or temporary message
            const isCurrentUser = (currentUserId && msg.user_id === currentUserId) || 
                                  msg.username === 'You' || 
                                  msg.id.startsWith('temp-');
            const isConsecutiveMessage = index > 0 && messages[index - 1].username === msg.username;
            const isImage = msg.type === 'img';
            
            return (
              <div 
                key={`${msg.id}-${index}`} 
                className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'} ${isConsecutiveMessage ? 'mt-2' : 'mt-4'} group relative`}
              >
                {!isConsecutiveMessage && (
                  <div className="flex items-center mb-1 gap-2 justify-between w-full">
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${isCurrentUser ? 'text-brand-500' : 'text-gray-900 dark:text-white'}`}>
                        {msg.username}
                      </span>
                      <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                        {new Date(msg.timestamp).toLocaleTimeString()} {new Date(msg.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                )}
                <div className="relative">
                  
                  <div 
                    className={`rounded-2xl shadow-sm max-w-[85%] overflow-hidden ${
                      isCurrentUser 
                        ? `${isImage ? '' : 'p-3'} bg-brand-100 dark:bg-brand-700 ${isImage ? '' : 'rounded-tr-none'}` 
                        : `${isImage ? '' : 'p-3'} bg-white dark:bg-gray-700 ${isImage ? '' : 'rounded-tl-none'} border border-gray-200 dark:border-gray-600`
                    }`}
                  >
                  {isImage ? (
                    <img 
                      src={msg.message} 
                      alt="Shared image"
                      className="max-w-full rounded object-cover cursor-pointer"
                      onClick={() => window.open(msg.message, '_blank')}
                      style={{ maxHeight: '200px' }}
                    />
                  ) : (
                    <p className={`whitespace-pre-wrap break-words text-sm ${
                      isCurrentUser ? 'text-brand-800 dark:text-brand-100' : 'text-gray-800 dark:text-gray-200'
                    }`}>
                      {msg.message}
                    </p>
                  )}
                  </div>
                </div>
                {isCurrentUser && isConsecutiveMessage && (
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 mr-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                )}
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 dark:text-gray-400 italic">
              {t('chat.noMessages')}
            </p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message input */}
      <div className="flex items-center gap-2">
        
        {/* Message input */}
        <div className="flex-1 relative">
          <Input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('chat.typeSomething')}
            className="w-full  rounded-full"
          />
        </div>
        
        {/* Send button - circular with TelegramIcon */}
          {/* Attachment button */}
          <button
            type="button"
            onClick={handleFileClick}
            disabled={uploading}
            className="p-2 rounded-full flex items-center justify-center w-10 h-10 bg-gray-100 hover:bg-gray-200 transition-colors focus:outline-none"
            title={t('chat.attachImage')}
          >
            <AttachmentIcon className="text-brand-500" size={22} />
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
          </button>
        <button
          type="button"
          onClick={handleSendMessage}
          disabled={!newMessage.trim() || uploading}
          className={`p-2 rounded-full flex items-center justify-center w-10 h-10 
            ${!newMessage.trim() || uploading 
              ? 'bg-brand-300 text-gray-500 cursor-not-allowed' 
              : 'bg-brand-500 text-white hover:bg-brand-600'} 
              transition-colors focus:outline-none`}
        >
          <TelegramIcon className="text-white" size={20} />
        </button>
      </div>
    </div>
  );
};

export default Chat;
