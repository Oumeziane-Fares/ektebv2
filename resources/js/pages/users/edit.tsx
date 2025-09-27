import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import Button from "../../components/ui/button/Button";
import LinkButton from "../../components/ui/button/LinkButton";
import { ChevronRightIcon, ChevronLeftIcon, CloseIcon, UserIcon, TrashIcon } from "../../components/icons";
import { ConfirmDeleteModal } from "../../components/ui/modal/ConfirmDeleteModal";
import { newsLanguages, websiteLanguages } from '../../helpers/languages';
import { Input, Checkbox, Label, Select, DatePicker, FileInput, EmailInput, PasswordInput } from '../../components/ui/form';
import { useUserForm, User } from '../../hooks/use-users-form';

interface EditUserProps {
  user: User;
}

export default function EditUser({ user }: EditUserProps) {
  const { t, i18n } = useTranslation();
  
  // Use the user form hook for editing
  const { 
    formData, 
    errors, 
    logoFile,
    currentLogoUrl,
    handleChange, 
    setFieldValue,
    handleLogoChange,
    handleSubmit,
    showDeleteModal,
    setShowDeleteModal,
    isDeleting,
    handleDeleteUser,
    handleConfirmDelete
  } = useUserForm(user);



  return (
    <NewAppLayout>
      <Head title={t('users.edit.title')} />
      
      <div className="space-y-6">
        {/* Header section: page title and back button */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('users.edit.title')}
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
        
        {/* Form section: user edit form */}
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
                    value={formData.name || ''}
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
                    value={formData.display_name || ''}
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
                    value={formData.email || ''}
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
                    value={formData.user_language || 'ar'}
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

              {/* Row 3: New Password and Password Confirmation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* New Password Field */}
                <div>
                  <Label htmlFor="password">
                    {t('users.edit.newPassword')} <span className="text-gray-500">({t('users.edit.optional')})</span>
                  </Label>
                  <PasswordInput
                    id="password"
                    name="password"
                    value={formData.password || ''}
                    onChange={handleChange}
                    placeholder={t('users.edit.newPasswordPlaceholder')}
                    error={!!errors.password}
                    hint={errors.password}
                  />
                </div>

                {/* Password Confirmation Field */}
                <div>
                  <Label htmlFor="password_confirmation">
                    {t('users.edit.newPasswordConfirmation')} <span className="text-gray-500">({t('users.edit.optional')})</span>
                  </Label>
                  <PasswordInput
                    id="password_confirmation"
                    name="password_confirmation"
                    value={formData.password_confirmation || ''}
                    onChange={handleChange}
                    placeholder={t('users.edit.newPasswordConfirmationPlaceholder')}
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
                    {!logoFile && currentLogoUrl && (
                      <div className="mt-2 flex items-center gap-2">
                        <img 
                          src={currentLogoUrl} 
                          alt="Current logo" 
                          className="h-10 w-auto object-contain"
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {t('users.currentLogo') || 'Current logo'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Submit, Cancel and Delete Buttons section */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="danger"
                  startIcon={<TrashIcon className="size-5" />}
                  onClick={handleDeleteUser}
                  className="order-3 w-full sm:w-auto sm:order-1"
                >
                  {t('users.edit.deleteUser')}
                </Button>
                <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto order-1 sm:order-2 justify-end">
                  <LinkButton
                    href="/users"
                    variant="outline"
                    startIcon={<CloseIcon className="size-5" />}
                    className="w-1/2 sm:w-auto"
                  >
                    {t('common.cancel')}
                  </LinkButton>
                  <Button
                    type="submit"
                    variant="primary"
                    startIcon={<UserIcon className="size-5" />}
                    className="w-1/2 sm:w-auto"
                  >
                    {t('users.edit.submit')}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title={t('modal.deleteTitle')}
        message={t('modal.deleteMessage')}
        confirmText={t('modal.confirmDelete')}
        cancelText={t('modal.cancel')}
        isLoading={isDeleting}
      />
    </NewAppLayout>
  );
}