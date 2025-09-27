import { Head, router } from '@inertiajs/react';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useTranslation } from 'react-i18next';
import Label from '@/components/ui/common/Label';
import FileInput from '@/components/ui/common/FileInput';
import Button from '@/components/ui/common/Button';
import Alert from '@/components/ui/common/Alert';
import { usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { PlayIcon, ShareIcon, MontageIcon, RefreshIcon, CheckIcon, CameraIcon, ImageIcon, DocumentIcon, ForwardIcon, CropIcon, EditIcon, TranslateIcon, DownloadIcon, TrashIcon, MicrophoneIcon, PlusIcon, SaveIcon, WordIcon, ArrowLeftIcon, ArrowRightIcon, ImageSquareIcon } from '@/components/icons';


interface Props {
  video: {
    id: number;
  };
}



  

const handleSubmit = (e: React.FormEvent<HTMLFormElement>, props: Props) => {
  e.preventDefault();
  const formData = new FormData(e.target as HTMLFormElement);
  
  router.post(`/videos/${props.video.id}/upload-manual-montage-files`, formData, {
    onSuccess: () => {
      console.log('Files uploaded successfully');
    },
    onError: (errors) => {
      console.log('Upload failed:', errors);
    }
  });
};



const videoManual = (props: Props) => {
    const { t } = useTranslation();
    const { props: pageProps } = usePage<SharedProps>();
    const message = (pageProps as { message?: { type: 'success' | 'error'; titleKey: string; messageKey: string } }).message;
      

  return (
    <NewAppLayout>
      <Head title={t('navigation.videoManual')} />

      
      {message && (
         <Alert
           variant={message.type}
           title={t(message.titleKey || (message.type === 'success' ? 'alerts.successTitle' : 'alerts.errorTitle'))}
           message={t(message.messageKey || (message.type === 'success' ? 'alerts.uploadFilesSuccess' : 'alerts.errorProcessingFile'))}
         />
       )}




      <form className="manual-upload-form" onSubmit={(e) => handleSubmit(e, props)}>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 ">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-medium">{t('videos.manualMontage')}</h2>
        <button 
          type="button"
          onClick={() => router.get(`/videos/results/${props.video.id}`)}
          className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition "
        >
          {t('videos.back')}
        </button>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* First Row */}
            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2 gap-2">

                <DocumentIcon size={18} className="text-brand-500 dark:text-gray-300 " />
                <h2 className="m-0 text-lg text-brand-500 font-medium">{t('videos.srtFile')}</h2>

              </div>
              <div className="p-6">
                <Label htmlFor="srtFile" className="m-0">{t('videos.uploadFile')}</Label>
                <FileInput
                  accept="text/srt"
                  id="srtFile"
                  name="srtFile"
                />
              </div>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2 gap-2">

                <CameraIcon size={18} className="text-brand-500 dark:text-gray-300 " />
                <h2 className="m-0 text-lg text-brand-500 font-medium">{t('videos.tiktokVideo')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="tiktokVideo" className="m-0">{t('videos.uploadFile')}</Label>
                <FileInput
                  accept="video/*"
                  id="tiktokVideo"
                  name="tiktokVideo"
                />
              </div>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2 gap-2">

                <CameraIcon size={18} className="text-brand-500 dark:text-gray-300 " />
                <h2 className="m-0 text-lg text-brand-500 font-medium">{t('videos.finalVideo')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="finalVideo" className="m-0">{t('videos.uploadFile')}</Label>
                <FileInput
                  accept="video/*"
                  id="finalVideo"
                  name="finalVideo"
                />
              </div>
            </div>

            {/* Second Row */}
            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2 gap-2">
              <DocumentIcon size={18} className="text-brand-500 dark:text-gray-300 " />
              <h2 className="m-0 text-lg text-brand-500 font-medium">{t('videos.prFile')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="prFile" className="m-0">{t('videos.uploadFile')}</Label>
                <FileInput
                  accept="application/pr"
                  id="prFile"
                  name="prFile"
                />
              </div>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl">
              <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2 gap-2">
              <DocumentIcon size={18} className="text-brand-500 dark:text-gray-300 " />
              <h2 className="m-0 text-lg text-brand-500 font-medium">{t('videos.psFile')}</h2>
              </div>
              <div className="p-6">
                <Label htmlFor="psFile" className="m-0">{t('videos.uploadFile')}</Label>
                <FileInput
                  accept="application/psd"
                  id="psFile"
                  name="psFile"
                />
              </div>
            </div>
          </div>
          
          {/* Covers Section */}
                    <div className="mt-6 border border-gray-200 dark:border-gray-800 rounded-2xl">
             <div className="flex items-center bg-gray-50 border-b border-gray-200 dark:bg-gray-800 rounded-t-2xl p-4 gap-2 gap-2">
               <ImageSquareIcon size={18} className="text-brand-500 dark:text-gray-300 " />
               <h2 className="m-0 text-lg text-brand-500 font-medium">{t('videos.finalCovers')}</h2>
             </div>
            
             <div className="p-6">
               <Label htmlFor="coverImages" className="m-0">{t('videos.uploadMultipleCovers')}</Label>
               <FileInput
                 accept="image/*"
                 id="coverImages"
                 name="coverImages[]"
                 multiple={true}
                 className="w-full"
               />
               <p className="text-sm text-gray-500 mt-2">{t('videos.coverImagesHelp')}</p>
             </div>
           </div>
        </div>

        <div className="flex justify-center pt-5">
          <Button
            type="submit"
            variant="primary"
          >
            {t('common.start')}
          </Button>
        </div>
      </form>
    </NewAppLayout>
  );
};

export default videoManual;
