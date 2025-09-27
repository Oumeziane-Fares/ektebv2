import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import NewAppLayout from '@/layouts/NewAppLayout';
import LinkButton from "../../components/ui/button/LinkButton";
import { PlusIcon } from "../../components/icons";
import Notification from "../../components/ui/notification/Notification";

interface PageProps {
  message?: {
    type: 'success' | 'error';
    text?: string;
    key?: string;
  };
}

export default function ProjectsIndex({ message }: PageProps) {
  const { t } = useTranslation();
  
  // State for notifications
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
    isVisible: boolean;
  }>({
    type: message?.type || 'success',
    message: message?.key ? t(message.key) : message?.text || '',
    isVisible: !!message
  });
  
  return (
    <NewAppLayout>
      <Head title={t('projects.title') || 'Projects'} />
      
      <div className="space-y-6">
        {notification.isVisible && (
          <Notification
            type={notification.type}
            message={notification.message}
            isVisible={notification.isVisible}
            onClose={() => setNotification(prev => ({ ...prev, isVisible: false }))}
          />
        )}
        
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('projects.title') || 'Projects'}
          </h1>
          <LinkButton
            href="/projects/new"
            variant="primary"
            startIcon={<PlusIcon className="size-5" />}
          >
            {t('projects.addNew') || 'Add New Project'}
          </LinkButton>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6">
            <p className="text-gray-600 dark:text-gray-400">
              {t('projects.description') || 'Manage your video projects here.'}
            </p>
          </div>
        </div>
      </div>
    </NewAppLayout>
  );
}