import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { SharedProps } from '@/types';

export type Language = 'ar' | 'en' | 'tr';

export const useServerLanguage = () => {
  const { props } = usePage<SharedProps>();
  const { i18n } = useTranslation();
  const language = (props.language as Language) || 'ar';
  const isRTL = language === 'ar';

  useEffect(() => {
    // if language of user is not the same as the language of i18n, change the language of i18n
    if (language && i18n.language !== language) {
      i18n.changeLanguage(language).catch(() => {});
    }

    // Update document direction
    document.dir = isRTL ? 'rtl' : 'ltr';

    // Update document language
    document.documentElement.lang = language;
  }, [language, isRTL, i18n]);

  return { language, isRTL };
};
