import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import UserSettingsSideLinks from '../side_links';
import Label from '@/components/ui/common/Label';
import Button from '@/components/ui/common/Button';
import PasswordInput from '@/components/ui/common/PasswordInput';
import Alert from '@/components/ui/common/Alert';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';

export default function PasswordSettingsPage() {
  const { t } = useTranslation();
  const { props } = usePage<SharedProps>();
  const flash = props?.message as { id?: string; type?: 'success' | 'error' | 'warning'; titleKey?: string; messageKey?: string } | undefined;
  const [showFlash, setShowFlash] = React.useState<boolean>(true);

  React.useEffect(() => {
    setShowFlash(true);
  }, [flash?.id]);

  const { data, setData, post, processing, errors, reset } = useForm({
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/user_settings/password');
  };

  return (
    <NewAppLayout>
      <Head title={t('userSettings.password')} />

      <div className="p-4 flex flex-col gap-6 md:flex-row">
        <UserSettingsSideLinks />

        <div className="flex-1 min-w-0">
          {flash && showFlash && (
            <div className="mb-6">
              <Alert
                variant={flash.type || 'success'}
                title={flash.titleKey ? t(flash.titleKey) : ''}
                message={flash.messageKey ? t(flash.messageKey) : ''}
                dismissible
                onClose={() => setShowFlash(false)}
              />
            </div>
          )}

          <section className="w-full max-w-xl">
            <form onSubmit={onSubmit} className="grid gap-4">
              <div>
                <Label>{t('auth.currentPassword')}</Label>
                <PasswordInput
                  value={data.current_password}
                  onChange={(e) => setData('current_password', e.target.value)}
                  togglePosition="left"
                />
                {errors.current_password && (
                  <p className="mt-1 text-xs text-red-600">{errors.current_password}</p>
                )}
              </div>
              <div>
                <Label>{t('auth.newPassword')}</Label>
                <PasswordInput
                  value={data.password}
                  onChange={(e) => setData('password', e.target.value)}
                  togglePosition="left"
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">{errors.password}</p>
                )}
              </div>
              <div>
                <Label>{t('auth.confirmPassword')}</Label>
                <PasswordInput
                  value={data.password_confirmation}
                  onChange={(e) => setData('password_confirmation', e.target.value)}
                  togglePosition="left"
                />
                {errors.password_confirmation && (
                  <p className="mt-1 text-xs text-red-600">{errors.password_confirmation}</p>
                )}
              </div>

              <div>
                <Button type="submit" disabled={processing}>
                  {t('common.save')}
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </NewAppLayout>
  );
}


