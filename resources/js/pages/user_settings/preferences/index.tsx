import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import Alert from '@/components/ui/common/Alert';
import UserSettingsSideLinks from '../side_links';
import Button from '@/components/ui/common/Button';
import LanguageSelect from '@/components/ui/common/LanguageSelect';
import DateFormatSelect from '@/components/ui/common/DateFormatSelect';

export default function PreferencesPage() {
  const { t } = useTranslation();
  const { props } = usePage<SharedProps>();
  const user = props?.auth?.user;
  const flash = props?.message as { id?: string; type?: 'success' | 'error' | 'warning'; titleKey?: string; messageKey?: string } | undefined;
  const [showFlash, setShowFlash] = React.useState<boolean>(true);
  React.useEffect(() => setShowFlash(true), [flash?.id]);
  const { data, setData, post, processing } = useForm({
    translate_language: (user?.translate_language as string) || 'en',
    date_format: (user?.date_format as string) || 'YYYY-MM-DD',
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/user_settings/preferences');
  };

  return (
    <NewAppLayout>
      <Head title={t('userSettings.preferences')} />

      <div className="p-4 flex flex-col gap-6 md:flex-row">
        <UserSettingsSideLinks />

        <div className="flex-1 min-w-0">
          <section className="w-full max-w-xl">
            {flash && showFlash && (
              <div className="mb-4">
                <Alert
                  variant={flash.type || 'success'}
                  title={flash.titleKey ? t(flash.titleKey) : ''}
                  message={flash.messageKey ? t(flash.messageKey) : ''}
                  dismissible
                  onClose={() => setShowFlash(false)}
                />
              </div>
            )}
            <form onSubmit={onSubmit} className="grid gap-4">
              <div>
                <label className="block text-sm mb-1.5 text-gray-700 dark:text-gray-300">{t('userSettings.preferences')}</label>
                <LanguageSelect
                  value={data.translate_language}
                  onChange={(v) => setData('translate_language', v)}
                />
              </div>
              <div>
                <label className="block text-sm mb-1.5 text-gray-700 dark:text-gray-300">Date Format</label>
                <DateFormatSelect
                  value={data.date_format}
                  onChange={(v) => setData('date_format', v)}
                />
              </div>
              <div>
                <Button type="submit" disabled={processing}>{t('common.save')}</Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </NewAppLayout>
  );
}


