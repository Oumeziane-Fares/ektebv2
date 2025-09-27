import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CloseIcon, PlusIcon } from '../../icons';
import FileInput from './FileInput';
import Button from './Button';

interface AddCoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (file: File) => void;
}

const AddCoverModal: React.FC<AddCoverModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (selectedFile) {
      onSubmit(selectedFile);
      setSelectedFile(null);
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
              {t('videos.addCover')}
            </h2>
          </div>
          
          {/* Content */}
          <div className="p-5">
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                {t('videos.attachFile')}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {t('videos.pleaseSelectCoverImage')}
              </p>
              
              <FileInput 
                onChange={handleFileChange}
                accept="image/*"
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
              startIcon={<PlusIcon size={18} />} 
              onClick={handleSubmit}
              disabled={!selectedFile}
            >
              {t('videos.addCover')}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddCoverModal;
