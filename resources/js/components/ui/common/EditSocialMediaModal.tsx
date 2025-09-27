import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from './Modal';
import Button from './Button';
import SelectInput, { SelectOption } from './SelectInput';

interface Platform {
  id: number;
  name: string;
}

interface SocialMedia {
  id: number;
  platform_id: number;
  platform_name: string;
  brand_id: number | null;
  facebook_id: string | null;
  instagram_id: string | null;
  twitter_id: string | null;
  tiktok_id: string | null;
  youtube_id: string | null;
}

interface EditSocialMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: number, data: Partial<SocialMedia>) => Promise<void>;
  socialMedia: SocialMedia | null;
  platforms: Platform[];
  isLoading?: boolean;
}

const EditSocialMediaModal: React.FC<EditSocialMediaModalProps> = ({
  isOpen,
  onClose,
  onSave,
  socialMedia,
  platforms,
  isLoading = false
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<Partial<SocialMedia>>({});
  
  useEffect(() => {
    if (socialMedia) {
      setFormData({
        platform_id: socialMedia.platform_id,
        brand_id: socialMedia.brand_id || undefined,
        facebook_id: socialMedia.facebook_id || '',
        instagram_id: socialMedia.instagram_id || '',
        twitter_id: socialMedia.twitter_id || '',
        tiktok_id: socialMedia.tiktok_id || '',
        youtube_id: socialMedia.youtube_id || ''
      });
    }
  }, [socialMedia]);

  const platformOptions: SelectOption[] = platforms.map((platform) => ({
    value: platform.id.toString(),
    label: platform.name,
  }));

  const handleChange = (name: keyof SocialMedia, value: string) => {
    // Convert platform_id and brand_id to numbers if they're not empty
    if (name === 'platform_id' && value) {
      setFormData({ ...formData, [name]: parseInt(value, 10) });
    } 
    else if (name === 'brand_id') {
      if (value === '' || value === null) {
        setFormData({ ...formData, [name]: null });
      } else {
        setFormData({ ...formData, [name]: parseInt(value, 10) });
      }
    } 
    else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async () => {
    if (socialMedia && formData) {
      await onSave(socialMedia.id, formData);
    }
  };

  if (!socialMedia) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('socialMedia.edit')}
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            {t('common.cancel')}
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? t('common.saving') : t('common.save')}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 py-2">
        <div>
          <label htmlFor="platform_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('socialMedia.platform')} *
          </label>
          <SelectInput
            id="platform_id"
            name="platform_id"
            value={formData.platform_id?.toString() || ''}
            onChange={(value) => handleChange('platform_id', value)}
            options={platformOptions}
            placeholder={t('socialMedia.selectPlatform')}
            required
          />
        </div>

        <div>
          <label htmlFor="brand_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('socialMedia.brandId')}
          </label>
          <input
            type="text"
            id="brand_id"
            name="brand_id"
            value={formData.brand_id?.toString() || ''}
            onChange={(e) => handleChange('brand_id', e.target.value)}
            className="field-input h-10 w-full rounded-lg border py-2 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
          />
        </div>

        <div>
          <label htmlFor="facebook_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('socialMedia.facebookId')}
          </label>
          <input
            type="text"
            id="facebook_id"
            name="facebook_id"
            value={formData.facebook_id || ''}
            onChange={(e) => handleChange('facebook_id', e.target.value)}
            className="field-input h-10 w-full rounded-lg border py-2 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
          />
        </div>

        <div>
          <label htmlFor="instagram_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('socialMedia.instagramId')}
          </label>
          <input
            type="text"
            id="instagram_id"
            name="instagram_id"
            value={formData.instagram_id || ''}
            onChange={(e) => handleChange('instagram_id', e.target.value)}
            className="field-input h-10 w-full rounded-lg border py-2 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
          />
        </div>

        <div>
          <label htmlFor="twitter_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('socialMedia.twitterId')}
          </label>
          <input
            type="text"
            id="twitter_id"
            name="twitter_id"
            value={formData.twitter_id || ''}
            onChange={(e) => handleChange('twitter_id', e.target.value)}
            className="field-input h-10 w-full rounded-lg border py-2 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
          />
        </div>

        <div>
          <label htmlFor="tiktok_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('socialMedia.tiktokId')}
          </label>
          <input
            type="text"
            id="tiktok_id"
            name="tiktok_id"
            value={formData.tiktok_id || ''}
            onChange={(e) => handleChange('tiktok_id', e.target.value)}
            className="field-input h-10 w-full rounded-lg border py-2 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
          />
        </div>

        <div>
          <label htmlFor="youtube_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('socialMedia.youtubeId')}
          </label>
          <input
            type="text"
            id="youtube_id"
            name="youtube_id"
            value={formData.youtube_id || ''}
            onChange={(e) => handleChange('youtube_id', e.target.value)}
            className="field-input h-10 w-full rounded-lg border py-2 px-3 text-sm bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:border-gray-500 focus:ring-gray-500"
          />
        </div>
      </div>
    </Modal>
  );
};

export default EditSocialMediaModal;
