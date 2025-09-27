import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import { newsLanguages, websiteLanguages } from '../../helpers/languages';
import Button from "../../components/ui/button/Button";
import LinkButton from "../../components/ui/button/LinkButton";
import { ChevronRightIcon, ChevronLeftIcon, CloseIcon, UserIcon } from "../../components/icons";
import { Input, Checkbox, Label, Select, FileInput, EmailInput, PasswordInput } from '../../components/ui/form';
import { useUserForm } from '../../hooks/use-users-form';

// Main component for creating a new user
export default function CreateUser() {
  const { t, i18n } = useTranslation();
  
  // Use the user form hook
  const { 
    formData, 
    errors, 
    logoFile,
    handleChange, 
    setFieldValue,
    handleLogoChange,
    handleSubmit
  } = useUserForm();



  return (
    <NewAppLayout>
      <Head title={t('users.create.title')} />
      
      <div className="space-y-6">
        {/* Header section: page title and back button */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('users.create.title')}
          </h1>
          <div className="flex items-center gap-4">
            <LinkButton
              href="/users"
              variant="outline"
              startIcon={i18n.language === 'ar' ? <ChevronRightIcon className="size-5" /> : <ChevronLeftIcon className="size-5" />}
            >
              {t('common.back')}
            </LinkButton>
          </div>
        </div>
        
        {/* Form section: user creation form */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Row 1: Name and Display Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name Field */}
                <div>
                  <Label htmlFor="name">
                    {t('users.name')}
                  </Label>
                  <Input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t('users.create.namePlaceholder')}
                    error={!!errors.name}
                    hint={errors.name}
                  />
                </div>

                {/* Display Name Field */}
                <div>
                  <Label htmlFor="display_name">
                    {t('users.displayName')}
                  </Label>
                  <Input
                    type="text"
                    id="display_name"
                    name="display_name"
                    value={formData.display_name}
                    onChange={handleChange}
                    placeholder={t('users.create.displayNamePlaceholder')}
                    error={!!errors.display_name}
                    hint={errors.display_name}
                  />
                </div>
              </div>

              {/* Row 2: Email, Website Language, and Theme */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Email Field */}
                <div>
                  <Label htmlFor="email">
                    {t('users.email')}
                  </Label>
                  <EmailInput
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t('users.create.emailPlaceholder')}
                    error={!!errors.email}
                    hint={errors.email}
                  />
                </div>

                {/* Website Language Field */}
                <div>
                  <Label htmlFor="user_language">
                    {t('users.websiteLanguage')}
                  </Label>
                  <Select
                    id="user_language"
                    name="user_language"
                    value={formData.user_language}
                    onChange={(value) => setFieldValue('user_language', value)}
                    options={websiteLanguages.map((lang) => ({
                      value: lang.code,
                      label: t(`languages.${lang.code}`)
                    }))}
                  />
                </div>

                {/* Website Theme Field */}
                <div>
                  <Label htmlFor="theme">
                    {t('users.websiteTheme')}
                  </Label>
                  <Select
                    id="theme"
                    name="theme"
                    value={formData.theme?.toString() ?? "1"}
                    onChange={(value) => setFieldValue('theme', parseInt(value))}
                    options={[
                      { value: "1", label: t('users.theme.light') },
                      { value: "0", label: t('users.theme.dark') }
                    ]}
                  />
                </div>
              </div>

              {/* Row 3: Password and Password Confirmation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Password Field */}
                <div>
                  <Label htmlFor="password">
                    {t('users.create.password')}
                  </Label>
                  <PasswordInput
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={t('users.create.passwordPlaceholder')}
                    error={!!errors.password}
                    hint={errors.password}
                  />
                </div>

                {/* Password Confirmation Field */}
                <div>
                  <Label htmlFor="password_confirmation">
                    {t('users.create.passwordConfirmation')}
                  </Label>
                  <PasswordInput
                    id="password_confirmation"
                    name="password_confirmation"
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    placeholder={t('users.create.passwordConfirmationPlaceholder')}
                    error={!!errors.password_confirmation}
                    hint={errors.password_confirmation}
                  />
                </div>
              </div>

              {/* Row 4: Is Customer and News Platform Language */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Is Customer Field */}
                <div className="flex items-center pt-2">
                  <Checkbox
                    id="is_customer"
                    checked={formData.is_customer === 1}
                    onChange={(checked) => setFieldValue('is_customer', checked ? 1 : 0)}
                    label={t('users.isCustomer')}
                  />
                </div>

                {/* News Platform Language Field (only shown if is_customer is checked) */}
                {formData.is_customer === 1 && (
                  <div>
                    <Label htmlFor="language">
                      {t('users.newsPlatformLanguage')}
                    </Label>
                    <Select
                      id="language"
                      name="language"
                      value={formData.language || ''}
                      onChange={(value) => setFieldValue('language', value)}
                      placeholder={t('users.create.selectLanguage')}
                      options={newsLanguages.map((lang) => ({
                        value: lang.code,
                        label: lang.name
                      }))}
                      error={!!errors.language}
                      hint={errors.language}
                    />
                  </div>
                )}
              </div>
              
              {/* Customer Logo Field (only shown if is_customer is checked) */}
              {formData.is_customer === 1 && (
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <Label htmlFor="logo">
                      {t('users.customerLogo') || 'Customer Logo'}
                    </Label>
                    <FileInput
                      id="logo"
                      name="logo"
                      onChange={handleLogoChange}
                      accept="image/*"
                      error={!!errors.logo}
                      hint={errors.logo}
                    />
                    <div className="mt-1 text-xs text-gray-500">
                      {t('users.logoSizeLimit') || 'Maximum file size: 2MB (JPEG, PNG, GIF, WebP)'}
                    </div>
                    {logoFile && !errors.logo && (
                      <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        {logoFile.name}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Submit and Cancel Buttons section */}
              <div className="flex flex-wrap items-center justify-end gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                <LinkButton
                  href="/users"
                  variant="outline"
                  startIcon={<CloseIcon className="size-5" />}
                  className="w-full sm:w-auto"
                >
                  {t('common.cancel')}
                </LinkButton>
                <Button
                  type="submit"
                  variant="primary"
                  startIcon={<UserIcon className="size-5" />}
                  className="w-full sm:w-auto"
                >
                  {t('users.create.submit')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </NewAppLayout>
  );
}