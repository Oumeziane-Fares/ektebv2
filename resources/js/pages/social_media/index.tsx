import { Head, Link, usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useEffect, useState } from 'react';
import Button from '@/components/ui/common/Button';
import IconButton from '@/components/ui/common/IconButton';
import { EditIcon, TrashIcon } from '@/components/icons/index';
import axios from 'axios';
import Alert from '@/components/ui/common/Alert';
import ConfirmModal from '@/components/ui/common/ConfirmModal';
import EditSocialMediaModal from '@/components/ui/common/EditSocialMediaModal';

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

interface FlashMessage {
  type: 'success' | 'error' | 'warning' | 'info';
  titleKey: string;
  messageKey: string;
}

interface Props {
  socialMedia: SocialMedia[];
  platforms: Platform[];
  flash?: {
    message?: FlashMessage;
  };
}

export default function SocialMediaIndex({ socialMedia, platforms, flash }: Props) {
  const { t } = useTranslation();
  const [socialMediaList, setSocialMediaList] = useState<SocialMedia[]>(socialMedia);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<SocialMedia | null>(null);
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState<{ title: string; message: string; variant: 'success' | 'error'; show: boolean }>({
    title: '',
    message: '',
    variant: 'success',
    show: false
  });
  const { props } = usePage<SharedProps>();
  const flashMessage = (props.flash as any)?.message;

  // Show flash message if it exists
  useEffect(() => {
    if (flashMessage) {
      setAlertMessage({
        title: t(flashMessage.titleKey),
        message: t(flashMessage.messageKey),
        variant: flashMessage.type,
        show: true
      });
      
      // Hide alert after 5 seconds
      const timer = setTimeout(() => {
        setAlertMessage(prev => ({ ...prev, show: false }));
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [flashMessage, t]);

  const handleEditClick = (item: SocialMedia) => {
    setCurrentItem(item);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (item: SocialMedia) => {
    setCurrentItem(item);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!currentItem) return;
    
    setLoading(true);
    try {
      // Use axios.post with _method: 'DELETE' to simulate DELETE request
      await axios.post(`/social-media/${currentItem.id}`, {
        _method: 'DELETE'
      });
      
      setSocialMediaList(socialMediaList.filter(item => item.id !== currentItem.id));
      setAlertMessage({
        title: t('alerts.successTitle'),
        message: t('socialMedia.deleteSuccess'),
        variant: 'success',
        show: true
      });
      setDeleteModalOpen(false);
      
      // Hide alert after 5 seconds
      setTimeout(() => {
        setAlertMessage(prev => ({ ...prev, show: false }));
      }, 5000);
    } catch (error) {
      console.error('Error deleting social media:', error);
      setAlertMessage({
        title: t('alerts.errorTitle'),
        message: String(error),
        variant: 'error',
        show: true
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: number, data: Partial<SocialMedia>) => {
    setLoading(true);
    try {
      const response = await axios.put(`/social-media/${id}`, data);
      
      // Update the item in the list
      setSocialMediaList(prevList => 
        prevList.map(item => 
          item.id === id 
            ? { 
                ...item, 
                ...data, 
                // Update platform_name based on selected platform_id
                platform_name: platforms.find(p => p.id === Number(data.platform_id))?.name || item.platform_name
              } 
            : item
        )
      );
      
      setAlertMessage({
        title: t('alerts.successTitle'),
        message: t('socialMedia.updateSuccess'),
        variant: 'success',
        show: true
      });
      setEditModalOpen(false);
      
      // Hide alert after 5 seconds
      setTimeout(() => {
        setAlertMessage(prev => ({ ...prev, show: false }));
      }, 5000);
    } catch (error) {
      console.error('Error updating social media:', error);
      setAlertMessage({
        title: t('alerts.errorTitle'),
        message: t('socialMedia.updateError'),
        variant: 'error',
        show: true
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <NewAppLayout>
      <Head title={t('socialMedia.title')} />

      <div className="container mx-auto p-6">
        {alertMessage.show && (
          <Alert
            variant={alertMessage.variant}
            title={alertMessage.title}
            message={alertMessage.message}
            dismissible
            onClose={() => setAlertMessage(prev => ({ ...prev, show: false }))}
          />
        )}

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">{t('socialMedia.title')}</h1>
          <Link href={route('social-media.create')}>
            <Button>{t('socialMedia.createNew')}</Button>
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t('socialMedia.platform')}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t('socialMedia.facebookId')}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t('socialMedia.instagramId')}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t('socialMedia.twitterId')}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t('socialMedia.tiktokId')}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t('socialMedia.youtubeId')}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {socialMediaList.length > 0 ? (
                socialMediaList.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-900 dark:text-white">
                      {item.platform_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 dark:text-gray-300">
                      {item.facebook_id || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 dark:text-gray-300">
                      {item.instagram_id || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 dark:text-gray-300">
                      {item.twitter_id || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 dark:text-gray-300">
                      {item.tiktok_id || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 dark:text-gray-300">
                      {item.youtube_id || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <div className="flex justify-center space-x-2">
                        <IconButton 
                          icon="EditIcon" 
                          onClick={() => handleEditClick(item)} 
                          ariaLabel={t('common.edit')}
                        />
                        <IconButton 
                          icon="TrashIcon" 
                          onClick={() => handleDeleteClick(item)} 
                          ariaLabel={t('common.delete')}
                          className="text-red-600 hover:text-red-800"
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-300">
                    {t('socialMedia.noRecords')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title={t('common.delete')}
        message={t('socialMedia.deleteConfirmation')}
        variant="danger"
        isLoading={loading}
      />

      {/* Edit Modal */}
      <EditSocialMediaModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={handleUpdate}
        socialMedia={currentItem}
        platforms={platforms}
        isLoading={loading}
      />
    </NewAppLayout>
  );
}