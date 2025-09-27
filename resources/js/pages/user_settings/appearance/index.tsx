import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import UserSettingsSideLinks from '../side_links';
import Button from '@/components/ui/common/Button';
import DefaultTab from '@/components/ui/tabs/DefaultTab';

export default function AppearanceSettingsPage() {
  const { t } = useTranslation();
  const { props } = usePage<SharedProps>();
  const userTheme = props?.userTheme; // 'light' | 'dark'

  const { data, setData, post, processing } = useForm({
    theme: userTheme === 'dark' ? 0 : 1, // 1 light, 0 dark
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/user_settings/appearance');
  };

  return (
    <NewAppLayout>
      <Head title={t('userSettings.appearance')} />

      <div className="p-4 flex flex-col gap-6 md:flex-row">
        <UserSettingsSideLinks />

        <div className="flex-1 min-w-0">
          <section className="w-full max-w-xl">
            <div className="mb-4">
              <DefaultTab
                defaultActiveKey={data.theme === 1 ? 'light' : 'dark'}
                items={[
                  { key: 'light', title: t('common.light') || 'Light', content: null },
                  { key: 'dark', title: t('common.dark') || 'Dark', content: null },
                ]}
                onChange={(key) => setData('theme', key === 'light' ? 1 : 0)}
              />
            </div>
            <form onSubmit={onSubmit} className="grid gap-4">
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


