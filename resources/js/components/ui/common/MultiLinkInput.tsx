import React, { useId, useRef, useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { PasteIcon } from '../../icons';
import { t } from 'i18next';

type Props = {
  onChange?: (links: string[]) => void;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  value?: string[];
  id?: string;
  name?: string;
};

const MultiLinkInput: React.FC<Props> = ({
  onChange,
  className = '',
  disabled = false,
  placeholder,
  value = [],
  id,
  name,
}) => {
  const { props } = usePage<SharedProps>();
  const userLanguage = props?.auth?.user?.language || 'en';
  const isRTL = userLanguage === 'ar';

  const inputId = useId();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [textValue, setTextValue] = useState<string>(value.join('\n'));
  const [linkCount, setLinkCount] = useState<number>(0);

  useEffect(() => {
    const links = textValue
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    setLinkCount(links.length);
  }, [textValue]);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (textareaRef.current) {
        const newValue = textValue ? `${textValue}\n${text}` : text;
        setTextValue(newValue);
        updateLinks(newValue);
      }
    } catch (err) {
      console.error('Failed to paste: ', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setTextValue(newValue);
    updateLinks(newValue);
  };

  const updateLinks = (text: string) => {
    const links = text
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    onChange?.(links);
  };

  const pasteLabel = t('common.paste');
  const placeholderText = placeholder || t('videos.multiLinkPlaceholder', 'Each line is a separate link');

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`w-full ${className}`}>
      <div className="rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden h-full">
        <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 px-4 py-2 border-b border-gray-300 dark:border-gray-700">
          <button
            type="button"
            onClick={handlePaste}
            disabled={disabled}
            className="px-3 py-1.5 text-sm text-white flex items-center gap-2 rounded-md
                       bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)]
                       focus:outline-hidden focus:ring-2 focus:ring-brand-300
                       disabled:opacity-50 transition-colors"
          >
            <PasteIcon className="text-white" size={14} />
            {pasteLabel}
          </button>
          
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {t('videos.linkCount', 'Links')}: <span className="font-medium text-gray-800 dark:text-gray-200">{linkCount}</span>
          </div>
        </div>

        <div className="relative">
          <textarea
            id={id || inputId}
            name={name}
            ref={textareaRef}
            className="w-full px-4 py-3 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 
                       border-none focus:outline-none focus:ring-0 resize-none"
            value={textValue}
            onChange={handleChange}
            disabled={disabled}
            placeholder={placeholderText}
            rows={6}
            dir="ltr"
          />
        </div>
      </div>

    </div>
  );
};

export default MultiLinkInput;
