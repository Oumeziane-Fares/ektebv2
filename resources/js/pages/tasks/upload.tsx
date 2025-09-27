import { Head, router } from '@inertiajs/react';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useTranslation } from 'react-i18next';
import Label from '@/components/ui/common/Label';
import FileInput from '@/components/ui/common/FileInput';
import Button from '@/components/ui/common/Button';
import Alert from '@/components/ui/common/Alert';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { 
  DocumentIcon, 
  CameraIcon, 
  ImageSquareIcon,
  ArrowLeftIcon
} from '@/components/icons';

interface Props {
  task: {
    id: number;
    title: string;
    platform_name: string;
    final_files: Record<string, any>;
  };
}

const handleSubmit = (e: React.FormEvent<HTMLFormElement>, props: Props) => {
  e.preventDefault();
  const formData = new FormData(e.target as HTMLFormElement);
  
  router.post(`/tasks/${props.task.id}/update-final-files`, formData, {
    onSuccess: () => {
      console.log('Files uploaded successfully');
    },
    onError: (errors) => {
      console.log('Upload failed:', errors);
    }
  });
};

const TaskUpload = (props: Props) => {
  const { t } = useTranslation();
  const { props: pageProps } = usePage<SharedProps>();
  const message = (pageProps as { message?: { type: 'success' | 'error'; titleKey: string; messageKey: string } }).message;
  
  // Get existing files from task
  const finalFiles = props.task.final_files || {};

  return (
    <NewAppLayout>
      <Head title={t('tasks.uploadFinalFiles')} />

      {message && (
        <Alert
          variant={message.type}
          title={t(message.titleKey || (message.type === 'success' ? 'alerts.successTitle' : 'alerts.errorTitle'))}
          message={t(message.messageKey || (message.type === 'success' ? 'alerts.uploadFilesSuccess' : 'alerts.errorProcessingFile'))}
        />
      )}

      <form className="upload-form" onSubmit={(e) => handleSubmit(e, props)}>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-medium">{t('tasks.uploadFinalFiles')}: {props.task.title}</h2>
            <button 
              type="button"
              onClick={() => router.get(`/tasks/${props.task.id}`)}
              className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition flex items-center gap-2"
            >
              <ArrowLeftIcon size={16} />
              {t('tasks.back')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* First Row */}
            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2">
                <DocumentIcon size={18} className="text-brand-500 dark:text-gray-300" />
                <h2 className="m-0 text-lg text-brand-500 font-medium">{t('tasks.srtFile')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="srtFile" className="m-0">{t('tasks.uploadFile')}</Label>
                <FileInput
                  accept="text/srt"
                  id="srtFile"
                  name="srtFile"
                />
                {finalFiles.srt_file && (
                  <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                    {t('tasks.currentFile')}: {finalFiles.srt_file.name}
                  </div>
                )}
              </div>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2">
                <CameraIcon size={18} className="text-brand-500 dark:text-gray-300" />
                <h2 className="m-0 text-lg text-brand-500 font-medium">{t('tasks.tiktokVideo')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="tiktokVideo" className="m-0">{t('tasks.uploadFile')}</Label>
                <FileInput
                  accept="video/*"
                  id="tiktokVideo"
                  name="tiktokVideo"
                />
                {finalFiles.tiktok_video && (
                  <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                    {t('tasks.currentFile')}: {finalFiles.tiktok_video.name}
                  </div>
                )}
              </div>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2">
                <CameraIcon size={18} className="text-brand-500 dark:text-gray-300" />
                <h2 className="m-0 text-lg text-brand-500 font-medium">{t('tasks.finalVideo')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="finalVideo" className="m-0">{t('tasks.uploadFile')}</Label>
                <FileInput
                  accept="video/*"
                  id="finalVideo"
                  name="finalVideo"
                />
                {finalFiles.final_video && (
                  <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                    {t('tasks.currentFile')}: {finalFiles.final_video.name}
                  </div>
                )}
              </div>
            </div>

            {/* Second Row */}
            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2">
                <DocumentIcon size={18} className="text-brand-500 dark:text-gray-300" />
                <h2 className="m-0 text-lg text-brand-500 font-medium">{t('tasks.prFile')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="prFile" className="m-0">{t('tasks.uploadFile')}</Label>
                <FileInput
                  accept="application/pr"
                  id="prFile"
                  name="prFile"
                />
                {finalFiles.pr_file && (
                  <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                    {t('tasks.currentFile')}: {finalFiles.pr_file.name}
                  </div>
                )}
              </div>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2">
                <DocumentIcon size={18} className="text-brand-500 dark:text-gray-300" />
                <h2 className="m-0 text-lg text-brand-500 font-medium">{t('tasks.psFile')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="psFile" className="m-0">{t('tasks.uploadFile')}</Label>
                <FileInput
                  accept="application/psd"
                  id="psFile"
                  name="psFile"
                />
                {finalFiles.ps_file && (
                  <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                    {t('tasks.currentFile')}: {finalFiles.ps_file.name}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Covers Section */}
          <div className="mt-6 border border-gray-200 dark:border-gray-800 rounded-2xl">
            <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2">
              <ImageSquareIcon size={18} className="text-brand-500 dark:text-gray-300" />
              <h2 className="m-0 text-lg text-brand-500 font-medium">{t('tasks.finalCovers')}</h2>
            </div>
            
            <div className="p-6">
              <Label htmlFor="coverImages" className="m-0">{t('tasks.uploadMultipleCovers')}</Label>
              <FileInput
                accept="image/*"
                id="coverImages"
                name="coverImages[]"
                multiple={true}
                className="w-full"
              />
              <p className="text-sm text-gray-500 mt-2">{t('tasks.coverImagesHelp')}</p>
              
              {finalFiles.final_covers && Object.keys(finalFiles.final_covers).length > 0 && (
                <div className="mt-4">
                  <h3 className="text-sm font-medium mb-2">{t('tasks.currentCovers')}:</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {Object.entries(finalFiles.final_covers).map(([key, cover]: [string, any]) => (
                      <div key={key} className="border rounded p-2">
                        <div className="text-xs text-gray-500 mb-1">Cover {key}</div>
                        <div className="text-sm truncate">{cover.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-5 mb-6">
          <Button
            type="submit"
            variant="primary"
          >
            {t('tasks.uploadFiles')}
          </Button>
        </div>
      </form>
    </NewAppLayout>
  );
};

export default TaskUpload;