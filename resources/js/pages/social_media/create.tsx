import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import SelectInput, { SelectOption } from '@/components/ui/common/SelectInput';
import Button from '@/components/ui/common/Button';
import { useState } from 'react';

interface Platform {
  id: number;
  name: string;
}

interface Props {
  platforms: Platform[];
}

export default function CreateSocialMedia({ platforms }: Props) {
  const { t } = useTranslation();
  
  const { data, setData, post, errors, processing } = useForm({
    platform_id: '',
    brand_id: '',
    facebook_id: '',
    instagram_id: '',
    twitter_id: '',
    tiktok_id: '',
    youtube_id: '',
  });

  const platformOptions: SelectOption[] = platforms.map((platform) => ({
    value: platform.id.toString(),
    label: platform.name,
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(route('social-media.store'));
  };

  return (
    <NewAppLayout>
      <Head title={t('socialMedia.create')} />

      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">{t('socialMedia.create')}</h1>
        </div>

        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-6">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-6 mb-6">
              <div>
                <label htmlFor="platform_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('socialMedia.platform')} *
                </label>
                <SelectInput
                  id="platform_id"
                  name="platform_id"
                  value={data.platform_id}
                  onChange={(value) => setData('platform_id', value)}
                  options={platformOptions}
                  placeholder={t('socialMedia.selectPlatform')}
                  required
                />
                {errors.platform_id && (
                  <div className="text-red-500 text-sm mt-1">{errors.platform_id}</div>
                )}
              </div>

              <div>
                <label htmlFor="brand_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('socialMedia.brandId')}
                </label>
                <input
                  type="text"
                  id="brand_id"
                  name="brand_id"
                  value={data.brand_id}
                  onChange={(e) => setData('brand_id', e.target.value)}
                  className="field-input h-11 w-full rounded-lg border py-2.5 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
                />
                {errors.brand_id && (
                  <div className="text-red-500 text-sm mt-1">{errors.brand_id}</div>
                )}
              </div>

              <div>
                <label htmlFor="facebook_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('socialMedia.facebookId')}
                </label>
                <input
                  type="text"
                  id="facebook_id"
                  name="facebook_id"
                  value={data.facebook_id}
                  onChange={(e) => setData('facebook_id', e.target.value)}
                  className="field-input h-11 w-full rounded-lg border py-2.5 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
                />
                {errors.facebook_id && (
                  <div className="text-red-500 text-sm mt-1">{errors.facebook_id}</div>
                )}
              </div>

              <div>
                <label htmlFor="instagram_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('socialMedia.instagramId')}
                </label>
                <input
                  type="text"
                  id="instagram_id"
                  name="instagram_id"
                  value={data.instagram_id}
                  onChange={(e) => setData('instagram_id', e.target.value)}
                  className="field-input h-11 w-full rounded-lg border py-2.5 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
                />
                {errors.instagram_id && (
                  <div className="text-red-500 text-sm mt-1">{errors.instagram_id}</div>
                )}
              </div>

              <div>
                <label htmlFor="twitter_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('socialMedia.twitterId')}
                </label>
                <input
                  type="text"
                  id="twitter_id"
                  name="twitter_id"
                  value={data.twitter_id}
                  onChange={(e) => setData('twitter_id', e.target.value)}
                  className="field-input h-11 w-full rounded-lg border py-2.5 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
                />
                {errors.twitter_id && (
                  <div className="text-red-500 text-sm mt-1">{errors.twitter_id}</div>
                )}
              </div>

              <div>
                <label htmlFor="tiktok_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('socialMedia.tiktokId')}
                </label>
                <input
                  type="text"
                  id="tiktok_id"
                  name="tiktok_id"
                  value={data.tiktok_id}
                  onChange={(e) => setData('tiktok_id', e.target.value)}
                  className="field-input h-11 w-full rounded-lg border py-2.5 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
                />
                {errors.tiktok_id && (
                  <div className="text-red-500 text-sm mt-1">{errors.tiktok_id}</div>
                )}
              </div>

              <div>
                <label htmlFor="youtube_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('socialMedia.youtubeId')}
                </label>
                <input
                  type="text"
                  id="youtube_id"
                  name="youtube_id"
                  value={data.youtube_id}
                  onChange={(e) => setData('youtube_id', e.target.value)}
                  className="field-input h-11 w-full rounded-lg border py-2.5 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
                />
                {errors.youtube_id && (
                  <div className="text-red-500 text-sm mt-1">{errors.youtube_id}</div>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={processing}>
                {t('common.save')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </NewAppLayout>
  );
}