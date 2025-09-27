import React, { useId, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { UploadIcon, XIcon } from '../../icons';
import { t } from 'i18next';

type Props = {
  onChange?: (files: File[]) => void;
  className?: string;
  accept?: string;
  disabled?: boolean;
  buttonLabel?: string;
  emptyText?: string;
  id?: string;
  name?: string;
  value?: File[];
};

const MultiFileInput: React.FC<Props> = ({
  onChange,
  className = '',
  accept,
  disabled = false,
  buttonLabel,
  emptyText,
  id,
  name,
  value = [],
}) => {
  const { props } = usePage<SharedProps>();
  const userLanguage = props?.auth?.user?.language || 'en';
  const isRTL = userLanguage === 'ar';

  const inputId = useId();
  const ref = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>(value);

  const handleOpen = () => ref.current?.click();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files ?? []);
    const updatedFiles = [...files, ...newFiles];
    setFiles(updatedFiles);
    onChange?.(updatedFiles);
    
    // Reset input value to allow selecting the same file again
    if (ref.current) {
      ref.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    onChange?.(updatedFiles);
  };

  const label = buttonLabel ?? t('common.chooseFiles');
  const empty = emptyText ?? t('common.noFilesSelected');

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`w-full ${className}`}>
      <div className="rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden h-full">
        <button
          type="button"
          onClick={handleOpen}
          disabled={disabled}
          className="w-full px-4 py-3 text-sm text-white flex items-center justify-center gap-2
                     bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)]
                     focus:outline-hidden focus:ring-2 focus:ring-brand-300
                     disabled:opacity-50 transition-colors"
        >
          <UploadIcon className="text-white" size={16} />
          {label}
        </button>

        <div className="p-3 bg-gray-50 dark:bg-gray-800 min-h-[100px] h-full">
          {files.length === 0 ? (
            <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-6">
              {empty}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('common.selectedFiles')}: {files.length}
              </div>
              {files.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between bg-white dark:bg-gray-700 rounded-md px-3 py-2 shadow-sm"
                >
                  <span className="text-sm text-gray-700 dark:text-gray-200 truncate flex-1 mr-2">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(index)}
                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1"
                  >
                    <XIcon size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <input
        id={id || inputId}
        name={name}
        ref={ref}
        type="file"
        className="sr-only"
        onChange={handleChange}
        accept={accept}
        multiple={true}
        disabled={disabled}
      />
    </div>
  );
};

export default MultiFileInput;