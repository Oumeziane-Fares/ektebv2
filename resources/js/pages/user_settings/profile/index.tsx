import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import UserSettingsSideLinks from '../side_links';
import Label from '@/components/ui/common/Label';
import Input from '@/components/ui/common/Input';
import Button from '@/components/ui/common/Button';
import Alert from '@/components/ui/common/Alert';
import { useProfileValidation } from '@/hooks/UserSettings/useProfileValidation';

export default function ProfilePage() {
  
  // Import the translation function from the i18next hook
  const { t } = useTranslation();
  // Get the current Inertia page props (contains server-sent data)
  const { props } = usePage<SharedProps>();
  const flash = props?.message as { id?: string; type?: 'success' | 'error' | 'warning'; titleKey?: string; messageKey?: string } | undefined;
  const [showFlash, setShowFlash] = React.useState<boolean>(true);

  // Reset dismissed state whenever a new flash message arrives (new visit)
  React.useEffect(() => {
    setShowFlash(true);
  }, [flash?.id]);
  // Define a TypeScript type for the authenticated user object
  type AuthUser = { id: number; name: string; email: string };
  // Define a TypeScript type for the page props, which may include an auth object with a user
  type PageProps = { auth?: { user?: AuthUser } };
  // Extract the user object from the page props, using type assertion and optional chaining
  const user = (props as PageProps)?.auth?.user;

  // Form state for profile fields
  const { data, setData, post, processing, errors } = useForm({
    name: user?.name ?? '',
  });
  const { validate } = useProfileValidation();
  const [clientErrors, setClientErrors] = React.useState<{ name?: string }>({});

  // Real-time validation for name and email
  React.useEffect(() => {
    setClientErrors(validate({ name: data.name, email: '' }));
  }, [data.name, validate]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/user_settings/profile');
  };

  return (
    <NewAppLayout>
      <Head title={t('userSettings.title')} />

      <div className="p-4 flex flex-col gap-6 md:flex-row">
        {/* Left: side links */}
        <UserSettingsSideLinks />

        {/* Right: profile form */}
        <div className="flex-1 min-w-0">
          {/* Flash alert (dismissible) */}
          <div className="space-y-3 mb-6">
            {flash && showFlash && (
              <Alert
                variant={flash.type || 'success'}
                title={flash.titleKey ? t(flash.titleKey) : t('alerts.successTitle')}
                message={flash.messageKey ? t(flash.messageKey) : ''}
                dismissible
                onClose={() => setShowFlash(false)}
              />
            )}
          </div>

          <section className="w-full max-w-xl">
            <form onSubmit={onSubmit} className="grid gap-4">
              <div>
                <Label>{t('userSettings.name')}</Label>
                <Input
                  type="text"
                  value={data.name}
                  onChange={(e) => setData('name', e.target.value)}
                />
                {(errors.name || clientErrors.name) && (
                  <p className="mt-1 text-xs text-red-600">{errors.name || clientErrors.name}</p>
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


