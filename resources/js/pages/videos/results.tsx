import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useTranslation } from 'react-i18next';
import { useResults } from '@/hooks/videos/useResults';
import { router } from '@inertiajs/react';
import Alert from '@/components/ui/common/Alert';
import Input from '@/components/ui/common/Input';
import DatePicker from '@/components/ui/common/DatePicker';
import Label from '@/components/ui/common/Label';
import Button from '@/components/ui/common/Button';
import TimeDisplayField from '@/components/ui/common/TimeDisplayField';
import SimpleTimeField from '@/components/ui/common/SimpleTimeField';
import { PlayIcon, PauseIcon, ShareIcon, MontageIcon, RefreshIcon, CheckIcon, CameraIcon, ImageIcon, DocumentIcon, ForwardIcon, CropIcon, EditIcon, TranslateIcon, DownloadIcon, TrashIcon, MicrophoneIcon, PlusIcon, SaveIcon, WordIcon, ArrowLeftIcon, ArrowRightIcon, ChatIcon, FacebookIcon } from '@/components/icons';
import { ReplaceFileModal, CropImageModal } from '@/components/ui/common';
import Chat from '@/components/ui/common/Chat';
import CropVideoModal from '@/components/ui/common/CropVideoModal';
import AddCoverModal from '@/components/ui/common/AddCoverModal';
import Radio from '@/components/ui/common/Radio';







interface Message {
  id: string;
  username: string;
  message: string;
  timestamp: string;
}

interface video {
  id: number;
  status: number;
  source_url: string;
  original_lang: string;
  translated_lang: string;
  source: string;
  location: string;
  date: string;
  start_time: string;
  end_time: string;
  cutted_url: string;
  srt_original: string;
  srt_translated: string;
  srt_original_parsed?: Array<{id: number, startTime: string, endTime: string, text: string}>;
  srt_translated_parsed?: Array<{id: number, startTime: string, endTime: string, text: string}>;
  created_at: string;
  chat?: Array<Message>;
  meta: {
    main_title: string;
    title: string;
    description?: string;
    final_video?: string;
    date_formated?: string;
    covers?: {
      selected: string;
      '1': string;
      '2': string;
      '3': string;
      '4': string;
      '5': string;
      [key: string]: string;
    };
    final_covers?: {
      selected: string;
      '1': string;
      '2': string;
      '3': string;
      '4': string;
      '5': string;
      [key: string]: string;
    };
    speakers?: {
      name1?: string;
      name2?: string;
      name3?: string;
      name4?: string;
      name5?: string;
      name6?: string;
      position1?: string;
      position2?: string;
      position3?: string;
      position4?: string;
      position5?: string;
      position6?: string;
      speaker1?: string;
      speaker2?: string;
      speaker3?: string;
      speaker4?: string;
      speaker5?: string;
      speaker6?: string;
      speaker_time1?: string;
      speaker_time2?: string;
      speaker_time3?: string;
      speaker_time4?: string;
      speaker_time5?: string;
      speaker_time6?: string;
      [key: string]: string | undefined;
    };
  };
  message?: {
    type: 'success' | 'error';
    titleKey: string;
    messageKey: string;
  };
  
}


interface Props {
  video: video;
  auth: {
    user: {
      id: number;
    };
  };
}

interface FlashProps {
  success?: string;
  error?: string;
}

const videoResults = (props: Props) => {
  const { t } = useTranslation();
  const { video } = props;
  const { props: pageProps } = usePage<SharedProps>();
  const flash = (pageProps as { flash?: FlashProps }).flash || {};
  const message = (pageProps as { message?: { type: 'success' | 'error'; titleKey: string; messageKey: string } }).message;
  
  // Create a reference to the video element
  const videoRef = React.useRef<HTMLVideoElement>(null);
  
  // Use custom hook for managing form state and UI logic
  const { 
    formData, 
    handleInputChange, 
    handleDateChange, 
    handleFormSubmit,
    isReplaceFileModalOpen,
    setIsReplaceFileModalOpen,
    isAddCoverModalOpen,
    setIsAddCoverModalOpen,
    selectedCover,
    setSelectedCover,
    originalSubtitles,
    translatedSubtitles,
    updateSubtitleText,
    updateSubtitleTime,
    handleSpeakerChange,
    addSpeaker,
    removeSpeaker,
    playVideoSegment,
    pauseVideo,
    isPlaying,
    // Newly moved functions
    handleFileReplacement,
    handleAddCover,
    deleteCover
  } = useResults(video);
  
  // State for image crop modal
  const [isCropModalOpen, setIsCropModalOpen] = React.useState(false);
  const [imageToCrop, setImageToCrop] = React.useState<{ key: string, url: string } | null>(null);
  
  // State for video crop modal
  const [isVideoCropModalOpen, setIsVideoCropModalOpen] = React.useState(false);
  const [videoToCrop, setVideoToCrop] = React.useState<{ key: string, url: string } | null>(null);
  
  // Note: handleFileReplacement, handleAddCover and deleteCover have been moved to useResults hook
  


  return (
    <NewAppLayout>
      <Head title={t('navigation.videoResults')} />

       {message?.type === 'success' && (
         <Alert
           variant="success"
           title={t(message.titleKey || 'alerts.successTitle')}
           message={t(message.messageKey || 'alerts.videoInfoUpdateSuccess')}
         />
       )}




        
        {/* Action Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-lg  mb-6 border border-gray-200 dark:border-gray-700 border border-gray-200 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-wrap gap-4">
            <h2 className="text-xl font-medium text-gray-900 dark:text-white">
              {t('videos.actions')}
            </h2>

              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={() => router.get(`/videos/retry-process/${video.id}`)}
                  variant="secondary"
                  startIcon={<RefreshIcon size={18} />}
                >
                  {t('videos.retryProcess')}
                </Button>
                {video.cutted_url && (
                  <Button 
                    onClick={() => {
                      router.post(route('videos.send-to-montage'), { video_id: video.id });
                    }}
                    variant="primary"
                    startIcon={<MontageIcon size={18} />}
                  >
                    {t('videos.sendToMontage')}
                  </Button>
                )}
                <Button 
                  onClick={() => router.get(`/videos/manual/${video.id}`)}
                  variant="primary"
                  startIcon={<MontageIcon size={18} />}
                >
                  {t('videos.manualMontage')}
                </Button>
                <Button 
                  onClick={() => {
                    router.post(route('videos.update-video-info', video.id), { status: 4 });
                  }}
                  variant="secondary"
                  startIcon={<RefreshIcon size={18} />}
                >
                  {t('videos.backToReview')}
                </Button>
                <Button 
                  onClick={() => {
                    router.post(route('videos.update-video-info', video.id), { status: 8 });
                  }}
                  variant="secondary"
                  startIcon={<CheckIcon size={18} />}
                >
                  {t('videos.delivered')}
                </Button>




              </div>
          </div>
        </div>









        {/* Final Video and Chat Section */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
          {/* Final Video Player */}
        
          <div className="md:col-span-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
                <CameraIcon size={18} className="text-brand-500 dark:text-gray-300" />
                {t('videos.finalVideo')}
              </h2>
              <div className="flex flex-wrap gap-4">
                  <Button
                    onClick={() => window.open(route('videos.share', video.id), '_blank')}
                    variant="primary"
                    startIcon={<ShareIcon size={18} />}
                  >
                    {t('videos.shareLink')}
                  </Button>
                  <Button
                    onClick={() => window.open(route('videos.social-media-share', video.id), '_blank')}
                    variant="primary"
                    startIcon={<FacebookIcon size={18} />}
                  >
                    {t('videos.socialMediaShare')}
                  </Button>
                </div>
            </div>
              <div className="p-6">
                {video.meta.final_video ? (
                  <div className="aspect-w-16 aspect-h-9 mb-4 w-fit mx-auto" style={{ maxHeight: '480px' }}>
                    <video 
                      controls 
                      className="w-full h-full rounded-lg"
                      src={video.meta.final_video}
                      style={{ maxHeight: '480px', objectFit: 'contain' }}
                    >
                      {t('common.yourBrowserDoesNotSupportVideoTag')}
                    </video>
                  </div>
                ) : (
                  <div className="aspect-w-16 aspect-h-9 flex items-center justify-center rounded-lg p-4">
                    <p className="text-gray-500 dark:text-gray-400">
                      {t('videos.noFinalVideoYet')}
                    </p>
                  </div>
                )}
              </div>
          </div>

          {/* Chat Section */}
          <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200  dark:border-gray-700">
            <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
                <ChatIcon size={18} className="text-brand-500 dark:text-gray-300" />
                {t('videos.chat')}
              </h2>
            </div>
            <div className="p-6">
              <Chat 
                videoId={video.id} 
                messages={video.chat || []} 
                currentUserId={(pageProps as any).auth?.user?.id} 
              />
            </div>
          </div>
        </div>









        {/* Cover Images */}
        <div className="bg-white dark:bg-gray-800 rounded-lg mb-6 border border-gray-200 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
              <ImageIcon size={18} className="text-brand-500 dark:text-gray-300 " />
              {t('videos.finalCover')}
            </h2>
          </div>
          <div className="p-6">
            {video.meta.final_covers && Object.keys(video.meta.final_covers).length > 0 ? (
              <div className="flex justify-center gap-4">
                {video.meta.final_covers.selected && (
                  <div className="relative">
                    <img 
                      src={video.meta.final_covers.selected} 
                      alt={t('videos.selectedCover')} 
                      className="max-h-96 w- rounded-lg border-2 border-brand-500"
                    />
                    <div className="absolute top-0 right-0 bg-brand-500 text-white text-xs px-2 py-1 rounded-bl-lg">
                      {t('videos.selected')}
                    </div>
                  </div>
                )}
                {['1', '2', '3', '4', '5','6', '7', '8', '9', '10'].map((key) => (
                  video.meta.final_covers && video.meta.final_covers[key] && video.meta.final_covers[key] !== video.meta.final_covers.selected && (
                    <div key={key}>
                      <img 
                        src={video.meta.final_covers[key]} 
                        alt={`${t('videos.cover')} ${key}`} 
                        className="max-h-96 rounded-lg"
                      />
                    </div>
                  )
                ))}
              </div>
            ) : (
              <div className="flex justify-center items-center p-10 text-gray-500 dark:text-gray-400">
                {t('videos.noFinalCoversYet')}
              </div>
            )}
          </div>
        </div>






        {/* Original Video Player */}
        <div className="bg-white dark:bg-gray-800 rounded-lg  mb-6 border border-gray-200 dark:border-gray-700 border border-gray-200 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
              <CameraIcon size={18} className="text-brand-500 dark:text-gray-300 " />
              {t('videos.videoPlayer')}
            </h2>
            <div className="flex items-center justify-center gap-4">
                  {video.source_url && (
                    <a
                      href={video.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="primary">
                        <ForwardIcon size={18} />
                        {t('videos.sourceUrlExternal')}
                      </Button>
                    </a>
                  )}

                  {video.cutted_url && (
                      <Button 
                        variant="primary"
                        onClick={() => {
                          setVideoToCrop({ key: String(video.id), url: video.cutted_url });
                          setIsVideoCropModalOpen(true);
                        }}
                      >
                         <CropIcon size={18} />
                         {t('videos.cropVideo')}
                      </Button>
                    )}


                  </div>
 
          </div>

            <div className="p-6">
              {video.cutted_url ? (
                <>
                  <div
                    className="aspect-w-16 aspect-h-9 mb-4 w-fit mx-auto"
                    style={{ maxHeight: '480px' }}
                  >
                    <video
                      ref={videoRef}
                      controls
                      className="w-full h-full rounded-lg"
                      src={video.cutted_url}
                      style={{ maxHeight: '480px', objectFit: 'contain' }}
                    >
                      {t('common.yourBrowserDoesNotSupportVideoTag')}
                    </video>
                  </div>


                  

                </>
              ) : (
                <div className="aspect-w-16 aspect-h-9 flex items-center justify-center rounded-lg p-4">
                  <p className="text-gray-500 dark:text-gray-400">
                    {t('project.noVideoAvailable')}
                  </p>
                </div>
              )}
            </div>
        </div>








        {/* Video Form */}
        <form onSubmit={(e) => handleFormSubmit(e, video.id)}>
          {/* Add hidden input for selected cover */}
          {selectedCover && <input type="hidden" name="selectedCover" value={selectedCover} />}



          {/* video Information */}
          <div className="bg-white dark:bg-gray-800 rounded-lg mb-6 border border-gray-200 dark:border-gray-700">
            <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
                <DocumentIcon size={18} className="text-brand-500 dark:text-gray-300 " />
                {t('videos.titlesAndDescription')}
              </h2>

            </div>
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">{t('videos.main_title')}</Label>
                    <Input 
                      type="text" 
                      id="main_title" 
                      name="main_title" 
                      value={formData.main_title}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="title">{t('videos.title')}</Label>
                    <Input 
                      type="text" 
                      id="title" 
                      name="title" 
                      value={formData.title}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  

                  
                  <div className="space-y-2">
                    <Label htmlFor="source">{t('videos.sourceName')}</Label>
                    <Input 
                      type="text" 
                      id="source" 
                      name="source" 
                      value={formData.source}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="location">{t('videos.geo')}</Label>
                    <Input 
                      type="text" 
                      id="location" 
                      name="location" 
                      value={formData.location}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="date">{t('videos.date')}</Label>
                    <DatePicker 
                      id="date" 
                      defaultDate={formData.date}
                      onChange={handleDateChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="date_formated">{t('videos.dateFormated')}</Label>
                    <Input 
                      type="text" 
                      id="date_formated" 
                      name="date_formated" 
                      value={formData.date_formated}
                      onChange={handleInputChange}
                      className="border border-gray-300 dark:border-gray-600"
                    />
                  </div>
                </div>
                
                <div className="space-y-3 mt-6">
                  <Label htmlFor="description">{t('videos.video_description')}</Label>
                  <textarea 
                    id="description" 
                    name="description" 
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-800 resize-y focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                    rows={3}
                  />
                </div>
              </div>
          </div>









          {/* Subtitles Side by Side */}
          <div className="bg-white dark:bg-gray-800 rounded-lg   mb-6 border border-gray-200 dark:border-gray-700">
            <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
                <EditIcon size={18} />
                {t('videos.subtitles')}
              </h2>

            </div>
              <div className="p-0">
                {/* Subtitles Table */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-100 dark:border-gray-700">
                    {/* Table Header */}
                    <thead>
                      <tr className="dark:bg-gray-700">
                        <th className="border border-gray-200 dark:border-gray-600 p-3 text-center text-sm font-medium text-gray-900 dark:text-white w-20 ">
                          {t('videos.segment')}
                        </th>
                        <th className="border border-gray-200 dark:border-gray-600 p-3 text-center text-sm font-medium text-gray-900 dark:text-white w-40">
                          {t('videos.segmentStart')}
                        </th>
                        <th className="border border-gray-200 dark:border-gray-600 p-3 text-center text-sm font-medium text-gray-900 dark:text-white w-40">
                          {t('videos.segmentEnd')}
                        </th>
                        <th className="border border-gray-200 dark:border-gray-600 p-3 text-center text-sm font-medium text-gray-900 dark:text-white">
                          {t('videos.originalLanguage')}
                        </th>
                        <th className="border border-gray-200 dark:border-gray-600 p-3 text-center text-sm font-medium text-gray-900 dark:text-white">
                          {t('videos.translatedLanguage')}
                        </th>
                        <th className="border border-gray-200 dark:border-gray-600 p-3 text-center text-sm font-medium text-gray-900 dark:text-white w-20">
                          {t('videos.play')}
                        </th>
                      </tr>
                    </thead>
                    {/* Table Body */}
                    <tbody>
                      {originalSubtitles && originalSubtitles.length > 0 ? (
                        originalSubtitles.map((subtitle, index) => {
                          const translatedSubtitle = translatedSubtitles?.find(t => t.id === subtitle.id);
                          return (
                            <tr key={subtitle.id} className="dark:hover:bg-gray-700">
                              {/* Segment Number */}
                              <td className="border border-gray-200 dark:border-gray-600 p-2 text-center">
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                  {subtitle.id}
                                </span>
                              </td>
                              
                              {/* Start Time */}
                              <td className="border border-gray-200 dark:border-gray-600 p-0 ">
                                <TimeDisplayField 
                                  id={`start_${subtitle.id}`}
                                  value={subtitle.startTime}
                                  onChange={(value) => {
                                    updateSubtitleTime(subtitle.id, 'startTime', value, true);
                                    if (translatedSubtitle) {
                                      updateSubtitleTime(subtitle.id, 'startTime', value, false);
                                    }
                                  }}
                                />
                              </td>
                              
                              {/* End Time */}
                              <td className="border border-gray-200 dark:border-gray-600 p-0 ">
                                <TimeDisplayField 
                                  id={`end_${subtitle.id}`}
                                  value={subtitle.endTime}
                                  onChange={(value) => {
                                    updateSubtitleTime(subtitle.id, 'endTime', value, true);
                                    if (translatedSubtitle) {
                                      updateSubtitleTime(subtitle.id, 'endTime', value, false);
                                    }
                                  }}
                                />
                              </td>
                              
                              {/* Original Language Text */}
                              <td className="border border-gray-200 dark:border-gray-600 p-0 ">
                                <textarea 
                                  className="w-full h-20 border-0 rounded-none m-0 p-4 resize-none bg-transparent focus:ring-0 focus:border-0 focus:outline-none text-gray-900 dark:text-white"
                                  value={subtitle.text}
                                  onChange={(e) => updateSubtitleText(subtitle.id, e.target.value, true)}
                                  name={`original_subtitle_${subtitle.id}_text`}
                                  placeholder={t('videos.originalSubtitlesContent')}
                                />
                              </td>
                              
                              {/* Translated Language Text */}
                              <td className="border border-gray-200 dark:border-gray-600 p-0 ">
                                <textarea 
                                  className="w-full h-20 border-0 rounded-none m-0 p-4 resize-none bg-transparent focus:ring-0 focus:border-0 focus:outline-none text-gray-900 dark:text-white"
                                  value={translatedSubtitle?.text || ''}
                                  onChange={(e) => updateSubtitleText(subtitle.id, e.target.value, false)}
                                  name={`translated_subtitle_${subtitle.id}_text`}
                                  placeholder={t('videos.translatedSubtitlesContent')}
                                />
                              </td>
                              
                              {/* Play/Pause Button */}
                              <td className="border border-gray-200 dark:border-gray-600 p-0 text-center">
                                <div className="flex items-center justify-center h-20">
                                  {isPlaying ? (
                                    <Button 
                                      variant="secondary" 
                                      onClick={() => pauseVideo(videoRef)}
                                      className="rounded-full p-2 border-0 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-600"
                                    >
                                      <PauseIcon size={16} className="text-gray-700 dark:text-gray-300" />
                                    </Button>
                                  ) : (
                                    <Button 
                                      variant="secondary" 
                                      onClick={() => playVideoSegment(
                                        videoRef, 
                                        subtitle.startTime, 
                                        subtitle.endTime,
                                        t('videos.playbackError')
                                      )}
                                      className="rounded-full p-2 border-0 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-600"
                                    >
                                      <PlayIcon size={16} className="text-gray-700 dark:text-gray-300" />
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={6} className="border border-gray-200 dark:border-gray-600 p-6 text-center text-gray-500 dark:text-gray-400">
                            {t('videos.noSubtitlesAvailable')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

              </div>


          </div>








        
        {/* SRT Files */}
        <div className="bg-white dark:bg-gray-800 rounded-lg  mb-6 border border-gray-200 dark:border-gray-700 border border-gray-200 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-wrap gap-4">
            <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
              <TranslateIcon size={18} />
              {t('videos.srtFiles')}
            </h2>
            <div className="flex flex-wrap gap-4 justify-between">
                                <div className="flex flex-wrap gap-4">
                  {video.srt_original && (
                    <a href={route('videos.download-subtitle', { id: video.id, type: 'original' })}>
                      <Button variant="primary" startIcon={<DownloadIcon size={18} />}>
                        {t('videos.downloadOriginalSubtitles')}
                      </Button>
                    </a>
                  )}
                  {video.srt_translated && (
                    <a href={route('videos.download-subtitle', { id: video.id, type: 'translated' })}>
                      <Button variant="primary" startIcon={<DownloadIcon size={18} />}>
                        {t('videos.downloadTranslatedSubtitles')}
                      </Button>
                    </a>
                  )}
                  <Button 
                    variant="primary" 
                    startIcon={<RefreshIcon size={18} />}
                    onClick={() => setIsReplaceFileModalOpen(true)}
                  >
                    {t('videos.replace')}
                  </Button>

                  </div>
            </div>
          </div>

        </div>






        
        {/* Speakers Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg  mb-6 border border-gray-200 dark:border-gray-700 border border-gray-200 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
              <MicrophoneIcon size={18} className="text-brand-500 dark:text-gray-300" />
              {t('videos.speakers')}
            </h2>
           <Button 
             variant="primary" 
             startIcon={<PlusIcon size={18} />} 
             onClick={() => {
               const newSpeakerIndex = addSpeaker();
               if (newSpeakerIndex) {
                 // Give time for DOM to update
                 setTimeout(() => {
                   // Find and scroll to the newly added speaker
                   const newSpeakerElement = document.getElementById(`speaker-${newSpeakerIndex}`);
                   if (newSpeakerElement) {
                     newSpeakerElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                   }
                 }, 100);
               }
             }}
           >
             {t('videos.addSpeaker')}
           </Button>
          </div>
          
          <div className="p-6">
            {(formData.speakers && Object.keys(formData.speakers).some(key => key.startsWith('name') && formData.speakers[key])) ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Get all indices with speakers and sort them */}
                {[1, 2, 3, 4, 5, 6]
                  .filter(i => formData.speakers?.[`name${i}`])
                  .map((i) => {
                const nameKey = `name${i}` as keyof typeof video.meta.speakers;
                const positionKey = `position${i}` as keyof typeof video.meta.speakers;
                
                return formData.speakers?.[nameKey] && (
                  <div 
                id={`speaker-${i}`}
                key={`speaker-${i}`} 
                className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden"
                style={{ animation: "fadeIn 0.5s ease-in-out" }}
              >
                    <div className="p-3 border-b border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                        {t('videos.speakerName')}
                      </h3>
                      <Button 
                        variant="red" 
                        startIcon={<TrashIcon size={18} />} 
                        onClick={() => removeSpeaker(i)}
                      >
                        {t('common.delete')}
                      </Button>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-2 col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {t('videos.speakerName')}
                        </label>
                        <Input
                          type="text"
                          value={String(formData.speakers?.[nameKey] || '')}
                          onChange={(e) => handleSpeakerChange(i, 'name', e.target.value)}
                          className="w-full"
                        />
                        </div>
                        <div className="space-y-2 col-span-2">


                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {t('videos.speakerPosition')}
                        </label>
                        <Input
                          type="text"
                          value={String(formData.speakers?.[positionKey] || '')}
                          onChange={(e) => handleSpeakerChange(i, 'position', e.target.value)}
                          className="w-full"
                        />
                        </div>                  
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {t('videos.startTime')}
                        </label>
                        <SimpleTimeField
                          value={String(formData.speakers?.[`speaker_time${i}`] || "00:01:00")}
                          onChange={(value) => handleSpeakerChange(i, 'time', value)}
                        />
                      </div>
                    </div>
                  </div>
                );
                })}
              </div>
            ) : (
              <div className=" text-center">
                <p className="text-gray-500 dark:text-gray-400 ">{t('videos.noSpeakers')}</p>
              </div>
            )}
          </div>
        </div>





        {/* Cover Images */}
        <div className="bg-white dark:bg-gray-800 rounded-lg mb-6 border border-gray-200 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="text-xl font-medium text-brand-500 dark:text-white flex items-center gap-2">
              <ImageIcon size={18} className="text-brand-500 dark:text-gray-300" />
              {t('videos.covers')}
            </h2>

            <div className="flex flex-wrap gap-4 justify-between">
              <div className="flex flex-wrap gap-4">
                {/* if covers images more than 10 hide the button */}
                {Object.keys(video.meta.covers || {}).length < 10 && (
                <Button 
                  variant="primary" 
                  startIcon={<PlusIcon size={18} />}
                  onClick={() => setIsAddCoverModalOpen(true)}
                >
                  {t('videos.addCover')}
                </Button>
                )}

              </div>
            </div>
          </div>
          <div className="p-6">
            {video.meta.covers && Object.keys(video.meta.covers || {}).length > 0 ? (
              <>
                <div className="relative">
                  <div className="overflow-hidden">
                    <div className="flex space-x-6 overflow-x-hidden px-1 py-2" id="covers-scroll-container" style={{ scrollBehavior: 'smooth' }}>
                      {/* Display all cover images with radio buttons */}
                      {Object.entries(video.meta.covers)
                        .filter(([key]) => key !== 'selected') // Filter out the 'selected' key
                        .map(([key, url]) => (
                          <div key={key} className="relative flex-shrink-0">
                            <img 
                              src={url as string} 
                              alt={`${t('project.cover')} ${key}`} 
                              className={`max-h-60 rounded-lg cursor-pointer ${url === (video.meta.covers?.selected || '') ? 'border-2 border-brand-500' : ''}`}
                            />
                            {/* Buttons for image actions */}
                            <div className="absolute top-2 left-2 flex flex-col gap-2">
                              {/* Crop button */}
                              <button
                                type="button"
                                className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full shadow"
                                onClick={() => {
                                  setImageToCrop({ key, url: url as string });
                                  setIsCropModalOpen(true);
                                }}
                                title={t('videos.cropImage')}
                              >
                                <CropIcon size={16} className="text-gray-700" />
                              </button>
                              
                              {/* Delete button */}
                              <button
                                type="button"
                                className="bg-red-100 hover:bg-red-200 p-2 rounded-full shadow"
                                onClick={() => {
                                  // Delete the cover image by updating the metadata
                                  deleteCover(key);
                                }}
                                title={t('videos.deleteCover')}
                              >
                                <TrashIcon size={16} className="text-red-600" />
                              </button>
                            </div>
                            <div className="absolute bottom-2 right-2 bg-black bg-opacity-60 rounded-full p-1">
                              <Radio
                                id={`cover-${key}`}
                                name="selectedCover"
                                value={key}
                                checked={selectedCover === key}
                                onChange={value => setSelectedCover(value)}
                                label=""
                                className="m-0"
                              />
                            </div>
                            {url === (video.meta.covers?.selected || '') && (
                              <div className="absolute top-0 right-0 bg-brand-500 text-white text-xs px-2 py-1 rounded-bl-lg">
                                {t('videos.selected')}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                  
                  {/* Navigation arrows */}
                  <button 
                    type="button"
                    className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-gray-200 bg-opacity-50 hover:bg-opacity-70 text-gray-900 p-2 rounded-full z-10"
                    onClick={() => {
                      const container = document.getElementById('covers-scroll-container');
                      if (container) container.scrollBy({ left: -300, behavior: 'smooth' });
                    }}
                  >
                    <ArrowLeftIcon size={30} />
                  </button>
                  <button 
                    type="button"
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-gray-200 bg-opacity-50 hover:bg-opacity-70 text-gray-900 p-2 rounded-full z-10"
                    onClick={() => {
                      const container = document.getElementById('covers-scroll-container');
                      if (container) container.scrollBy({ left: 300, behavior: 'smooth' });
                    }}
                  >
                    <ArrowRightIcon size={30} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex justify-center items-center p-10 text-gray-500 dark:text-gray-400">
                {t('videos.noCoversAvailable')}
              </div>
            )}
          </div>
        </div>















          {/* Save Button */}
          <div className="flex justify-center p-6 gap-4">
            <Button type="submit" variant="primary" startIcon={<SaveIcon size={18} />}>
              {t('videos.saveAllChanges')}
            </Button>


          </div>
        </form>





      {/* Replace File Modal */}
      <ReplaceFileModal 
        isOpen={isReplaceFileModalOpen}
        onClose={() => setIsReplaceFileModalOpen(false)}
        onSubmit={handleFileReplacement}
      />

      {/* Add Cover Modal */}
      <AddCoverModal
        isOpen={isAddCoverModalOpen}
        onClose={() => setIsAddCoverModalOpen(false)}
        onSubmit={handleAddCover}
      />

      {/* Image Crop Modal */}
      {imageToCrop && (
        <CropImageModal
          isOpen={isCropModalOpen}
          onClose={() => {
            setIsCropModalOpen(false);
            setImageToCrop(null);
          }}
          imageUrl={imageToCrop.url}
          imageKey={imageToCrop.key}
          onSave={(croppedImageBlob, imageKey) => {
            // Convert blob to File object for upload
            const fileName = `cropped_cover_${new Date().getTime()}.jpg`;
            const croppedFile = new File([croppedImageBlob], fileName, { type: 'image/jpeg' });
            
            // Use the existing handleAddCover function to add the cropped image as a new cover
            handleAddCover(croppedFile);
            
            // Close the modal
            setIsCropModalOpen(false);
            setImageToCrop(null);
          }}
        />
      )}
      
      {/* Video Crop Modal */}
      {videoToCrop && (
        <CropVideoModal
          isOpen={isVideoCropModalOpen}
          onClose={() => {
            setIsVideoCropModalOpen(false);
            setVideoToCrop(null);
          }}
          videoUrl={videoToCrop.url}
          videoKey={videoToCrop.key}
          onSave={(croppedVideoPath, videoKey) => {
            // Handle the cropped video path
            console.log('Cropped video saved at:', croppedVideoPath);
            
            // Show success notification using flash
            router.reload({
              data: {
                _token: document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
              },
              only: ['message'],
              onSuccess: () => {
                // Flash message will be shown on reload
              }
            });
            
            // Close the modal
            setIsVideoCropModalOpen(false);
            setVideoToCrop(null);
          }}
        />
      )}
    </NewAppLayout>
  );
};

export default videoResults;
