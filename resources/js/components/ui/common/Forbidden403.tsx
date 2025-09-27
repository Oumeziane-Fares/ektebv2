import React from 'react';
import { useTranslation } from 'react-i18next';

export interface Forbidden403Props {
  message?: string;
}

export default function Forbidden403(){
  const { t } = useTranslation();
  return (
    <div className="forbidden-error-page flex flex-col items-center justify-center h-full py-16">
      <div className="error-code text-8xl font-bold text-gray-300 mb-6">403</div>
      <div className="error-message text-xl text-gray-600 mb-8">{t('forbidden.message')}</div>
    </div>
  );
}
