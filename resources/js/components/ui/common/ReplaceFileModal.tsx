import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CloseIcon, SwapIcon } from '../../icons';
import Radio from './Radio';
import FileInput from './FileInput';
import Button from './Button';

interface ReplaceFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (fileType: 'original' | 'translated', file: File) => void;
}

const ReplaceFileModal: React.FC<ReplaceFileModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [selectedFileType, setSelectedFileType] = useState<'original' | 'translated'>('original');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (selectedFile) {
      onSubmit(selectedFileType, selectedFile);
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-lg z-999"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-1000 pointer-events-none">
        <div 
          className="bg-white dark:bg-gray-800 rounded-3xl w-full max-w-xl mx-4 pointer-events-auto"
          onClick={e => e.stopPropagation()} // Prevent clicks from closing modal
        >
          {/* Header */}
          <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700 rtl:flex-row-reverse">
            <div className="flex items-center gap-2 justify-center bg-gray-100 dark:bg-gray-700 rounded-full p-3 hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer">   
            <button 
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
              onClick={onClose}
            >
              <CloseIcon size={18} />
            </button>
            </div>
            <h2 className="text-xl font-medium text-gray-900 dark:text-white">
              {t('videos.replaceTranslationFile')}
            </h2>
          </div>
          
          {/* Content */}
          <div className="p-5">
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                {t('videos.fileType')}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {t('videos.pleaseSelectFileToReplace')}
              </p>
              
              <div className="flex items-center gap-8 mb-6">
                <Radio
                  id="originalFile"
                  name="fileType"
                  value="original"
                  checked={selectedFileType === "original"}
                  onChange={() => setSelectedFileType("original")}
                  label={t('videos.originalLanguageFile')}
                />
                <Radio
                  id="translatedFile"
                  name="fileType"
                  value="translated"
                  checked={selectedFileType === "translated"}
                  onChange={() => setSelectedFileType("translated")}
                  label={t('videos.translationFile')}
                />
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                {t('videos.attachFile')}
              </h3>
              <FileInput 
                onChange={handleFileChange}
                accept=".srt,.vtt,.txt"
                buttonLabel={t('common.chooseFile')}
                emptyText={t('common.noFileSelected')}
              />
            </div>
          </div>
          
          {/* Footer */}
          <div className="flex justify-start gap-4 p-5 border-t border-gray-200 dark:border-gray-700 rtl:flex-row-reverse">
            <Button 
              variant="secondary" 
              onClick={onClose}
            >
              {t('common.cancel')}
            </Button>
            <Button 
              variant="primary" 
              startIcon={<SwapIcon size={18} />} 
              onClick={handleSubmit}
              disabled={!selectedFile}
            >
              {t('videos.replaceFile')}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReplaceFileModal;
