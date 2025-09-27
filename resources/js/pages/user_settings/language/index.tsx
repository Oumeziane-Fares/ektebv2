import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import UserSettingsSideLinks from '../side_links';
import Button from '@/components/ui/common/Button';
import DefaultTab from '@/components/ui/tabs/DefaultTab';

export default function LanguageSettingsPage() {
  const { t } = useTranslation();
  const { props } = usePage<SharedProps>();
  const currentLang = (props?.auth?.user?.language as 'ar' | 'en' | 'tr' | undefined) || 'en';
  const { data, setData, post, processing } = useForm({
    language: currentLang,
  });

  const onSubmit = () => {
    // Submit normally to force full page reload after update
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/user_settings/language';
    const csrf = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null;
    const tokenInput = document.createElement('input');
    tokenInput.type = 'hidden';
    tokenInput.name = '_token';
    tokenInput.value = csrf?.content || '';
    const langInput = document.createElement('input');
    langInput.type = 'hidden';
    langInput.name = 'language';
    langInput.value = data.language;
    form.appendChild(tokenInput);
    form.appendChild(langInput);
    document.body.appendChild(form);
    form.submit();
  };

  return (
    <NewAppLayout>
      <Head title={t('userSettings.language')} />

      <div className="p-4 flex flex-col gap-6 md:flex-row">
        <UserSettingsSideLinks />

        <div className="flex-1 min-w-0">
          <section className="w-full max-w-xl">
            <div className="mb-4">
              <DefaultTab
                defaultActiveKey={data.language}
                items={[
                  { key: 'ar', title: t('languages.ar') || 'العربية', content: null },
                  { key: 'en', title: t('languages.en') || 'English', content: null },
                  { key: 'tr', title: t('languages.tr') || 'Türkçe', content: null },
                ]}
                onChange={(key) => setData('language', key as 'ar' | 'en' | 'tr')}
              />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="grid gap-4">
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


