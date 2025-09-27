import { FC, useRef, useState } from "react";
import { useTranslation } from 'react-i18next';

interface FileInputProps {
  className?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  accept?: string;
  error?: boolean;
  hint?: string;
  id?: string;
  name?: string;
}

const FileInput: FC<FileInputProps> = ({ className, onChange, accept, error, hint, id, name }) => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const handleLabelClick = () => {
    if (inputRef.current) {
      inputRef.current.click();
    }
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName(null);
    }
    
    // Call the original onChange handler
    if (onChange) {
      onChange(e);
    }
  };

  return (
    <div className="form-input-wrapper relative">
      <div className={`flex h-11 w-full overflow-hidden rounded-lg border ${error 
        ? "border-error-500 focus:border-error-300 dark:border-error-500" 
        : "border-gray-300 dark:border-gray-700"} bg-transparent`}>
        
        {/* Hidden original input */}
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          onChange={handleFileChange}
          accept={accept}
          id={id}
          name={name}
        />
        
        {/* Custom input display */}
        <div 
          className={`flex-1 px-4 py-2.5 text-sm text-gray-500 dark:text-gray-400 overflow-hidden text-ellipsis whitespace-nowrap ${
            inputRef.current?.files?.length ? "" : "text-gray-400 dark:text-gray-500"
          }`}
        >
          {fileName || t('common.noFileSelected')}
        </div>
        
        {/* Custom button */}
        <button
          type="button"
          onClick={handleLabelClick}
          className={`cursor-pointer border-0 ${isRTL ? 'border-r' : 'border-l'} border-solid border-gray-200 bg-gray-50 py-3 px-4 text-sm text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400`}
        >
          {t('common.chooseFile')}
        </button>
      </div>
      
      {hint && (
        <p
          className={`mt-1.5 text-xs ${
            error ? "text-error-500" : "text-gray-500"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );




};

export default FileInput;