import { Head, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { SharedProps } from '@/types';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useServerLanguage } from '@/hooks/use-server-language';
import Input from '@/components/ui/common/Input';
import Label from '@/components/ui/common/Label';
import LanguageSelect from '@/components/ui/common/LanguageSelect';
import Button from '@/components/ui/common/Button';
import Alert from '@/components/ui/common/Alert';
import useCreateVideoForm from '@/hooks/videos/createVideoValidation';
import { toSeconds } from '@/utils/timeUtils';
import DatePicker from '@/components/ui/common/DatePicker';
import MultiSelect from '@/components/ui/common/MultiSelect';
import CheckBox from '@/components/ui/common/CheckBox';
import MultiFileInput from '@/components/ui/common/MultiFileInput';
import MultiLinkInput from '@/components/ui/common/MultiLinkInput';
import SimpleTimeField from '@/components/ui/common/SimpleTimeField';
import { PlusIcon, InfoIcon } from '@/components/icons/index';
// Define platform type
type Platform = {
  id: number;
  name: string;
};

// Define props interface
interface CreatePageProps extends SharedProps {
  platforms: Platform[];
  isTest: boolean;
}

export default function CreateProjectPage() {
  const { t } = useTranslation();
  const { props } = usePage<CreatePageProps>();
  
  // Set up platform options from provided data
  const platformOptions = props.platforms?.map((platform: Platform) => ({
    value: platform.id.toString(),
    text: platform.name,
  })) || [];

  // Use the form hook with isTest value from backend
  const form = useCreateVideoForm(props.isTest);

  return (
    <NewAppLayout>
      <Head title={t('videos.title')} />
      <div className="mx-auto">
        <form className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 md:p-6 space-y-5">
          {/* Success message */}
          {props?.message?.type === 'success' && (
            <Alert
              variant="success"
              title={t(props?.message?.titleKey || 'alerts.successTitle')}
              message={t(props?.message?.messageKey || 'alerts.projectCreateSuccess')}
            />
          )}
          
          {/* Media Sources Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-medium text-brand-700 dark:text-brand-300">
              {t('videos.media_sources')}
            </h2>
            
            {/* Files Input */}
            <div className="flex gap-4 md:flex-row flex-col">
              <MultiFileInput
                accept="video/*"
                value={form.files}
                onChange={form.setFiles}
                buttonLabel={t('videos.chooseVideoFiles')}
                emptyText={t('videos.noFilesSelected')}
              />
            
            {/* URLs Input */}
              <MultiLinkInput
                value={form.urls}
                onChange={form.setUrls}
                placeholder={t('videos.multiLinkPlaceholder')}
              />
            </div>
            
            {/* Project count info */}
            {form.totalSources > 0 && (
              <div className="flex items-start gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <InfoIcon className="text-blue-600 dark:text-blue-400 mt-0.5" size={16} />
                <div className="text-sm text-blue-700 dark:text-blue-300">
                  <div className="font-medium mb-1">
                    {t('videos.projectsToBeCreated', 'Projects to be created')}: {form.totalProjects}
                  </div>
                  <div className="text-xs opacity-80">
                    ({form.files.length} {t('videos.files', 'files')} + {form.urls.length} {t('videos.links', 'links')}) × 
                    {form.platforms.length || 1} {t('videos.platforms', 'platforms')} × 
                    {!form.hasMultipleSources ? ` ${form.timeSegments.length} ${t('videos.segments', 'segments')}` : ' 1'}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="w-full h-[1px] bg-gray-200 dark:bg-gray-800 my-6"></div>

          {/* Basic settings */}
          <h2 className="text-xl font-medium my-4 text-brand-700 dark:text-brand-300">{t('videos.basic_settings')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <Label>{t('videos.platforms')}</Label>
              <MultiSelect
                label=""
                options={platformOptions}
                defaultSelected={form.platforms}
                onChange={form.setPlatforms}
              />
            </div>
            <div>
              <Label>{t('videos.sourceLanguage')} <span className="text-error-500">*</span></Label>
              <LanguageSelect value={form.srcLang} onChange={form.setSrcLang} />
            </div>
            <div>
              <Label htmlFor="projectDate">{t('videos.date')}</Label>
              <DatePicker
                id="projectDate"
                defaultDate={form.projectDate}
                placeholder={t('videos.datePlaceholder')}
                onChange={(selectedDates) => {
                  if (selectedDates.length > 0) {
                    form.setProjectDate(selectedDates[0].toISOString().split('T')[0]);
                  }
                }}
              />
            </div>
            <div>
              <Label htmlFor="sourceName">{t('videos.sourceName')}</Label>
              <Input
                id="sourceName"
                name="sourceName"
                type="text"
                placeholder={t('videos.sourceNamePlaceholder')}
                value={form.sourceName}
                onChange={(e) => form.setSourceName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="geo">{t('videos.geo')}</Label>
              <Input
                id="geo"
                name="geo"
                type="text"
                placeholder={t('videos.geoPlaceholder')}
                value={form.geoLocation}
                onChange={(e) => form.setGeoLocation(e.target.value)}
              />
            </div>
          </div>

          {/* Processing options */}
          <div className="grid grid-cols-2 md:grid-cols-4 items-start gap-4">
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <CheckBox
                label={t('videos.skipTranscription')}
                checked={form.skipTranscription}
                onChange={form.setSkipTranscription}
                helpText={t('videos.skipTranscriptionHelp')}
              />
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <CheckBox
                label={t('videos.skipCutting')}
                checked={form.hasMultipleSources ? true : form.skipCutting}
                onChange={form.setSkipCutting}
                disabled={form.hasMultipleSources}
                helpText={form.hasMultipleSources 
                  ? t('videos.skipCuttingMultipleSourcesHelp') 
                  : t('videos.skipCuttingHelp')}
              />
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <CheckBox
                label={t('videos.directMontage')}
                checked={form.directMontage}
                onChange={form.setDirectMontage}
                helpText={t('videos.directMontageHelp')}
              />
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <CheckBox
                label={t('videos.autoCreateMetadata')}
                checked={form.autoCreateMetadata}
                onChange={form.setAutoCreateMetadata}
                helpText={t('videos.autoCreateMetadataHelp')}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 items-start gap-4">
            <div>
            <Label htmlFor="title">{t('videos.title')}</Label>
              <Input
                id="title"
                name="title"
                type="text"
                placeholder={t('videos.titlePlaceholder')}
                value={form.title}
                onChange={(e) => form.setTitle(e.target.value)}
              />
            </div>
          </div>




          <div className="w-full h-[1px] bg-gray-200 dark:bg-gray-800 my-6"></div>

          {/* Time settings - only shown for single source */}
          {!form.hideTimeSegments && (
            <>
              <h2 className="text-xl font-medium my-4 text-brand-700 dark:text-brand-300">{t('videos.time_settings')}</h2>
              
              {form.timeSegments.map((segment, index) => (
                <div key={segment.id} className="py-4 mb-0">
                  <div className="grid grid-cols-1 md:grid-cols-3 items-start gap-4">
                    <div>
                      <Label htmlFor={`startTime-${segment.id}`}>
                        {t('videos.startTime')} <span className="text-error-500">*</span>
                      </Label>
                      <div dir="ltr">
                        <SimpleTimeField 
                          id={`startTime-${segment.id}`} 
                          value={segment.startTime} 
                          onChange={(value) => form.setSegmentStartTime(segment.id, value)} 
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor={`endTime-${segment.id}`}>
                        {t('videos.endTime')} <span className="text-error-500">*</span>
                      </Label>
                      <div dir="ltr">
                        <SimpleTimeField 
                          id={`endTime-${segment.id}`} 
                          value={segment.endTime} 
                          onChange={(value) => form.setSegmentEndTime(segment.id, value)} 
                        />
                      </div>
                    </div>
                    {form.timeSegments.length > 1 && (
                      <div className="md:self-end">
                        <Button
                          type="button"
                          variant="red"
                          onClick={() => form.removeTimeSegment(segment.id)}
                        >
                          {t('common.delete')}
                        </Button>
                      </div>
                    )}
                  </div>
                  {segment.startTime && segment.endTime && toSeconds(segment.endTime) <= toSeconds(segment.startTime) && (
                    <p className="mt-1.5 text-xs text-error-500">{t('videos.endAfterStartError')}</p>
                  )}
                </div>
              ))}
              
              <div className="flex justify-start">
                <Button 
                  type="button" 
                  variant="secondary" 
                  startIcon={<PlusIcon size={14} />}
                  onClick={() => form.addTimeSegment()}
                >
                  {t('videos.add_new_segment')}
                </Button>
              </div>
            </>
          )}
          
          {/* Message about hidden time settings for multiple sources */}
          {form.hideTimeSegments && (
            <div className="py-4 px-6 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
              <div className="flex items-start gap-3">
                <InfoIcon className="text-amber-600 dark:text-amber-400 mt-0.5" size={18} />
                <div>
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-1">
                    {t('videos.multipleSourcesNotice', 'Multiple sources detected')}
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    {t('videos.fullVideoProcessingNotice', 'When selecting multiple files or links, full videos will be processed. You can cut the videos after processing.')}
                  </p>
                </div>
              </div>
            </div>
          )}
            
          <div className="w-full h-[1px] bg-gray-200 dark:bg-gray-800 my-8"></div>

          {/* Hidden input for isTest - automatically set based on isAdmin function */}
          <input type="hidden" name="is_test" value={form.isTest ? '1' : '0'} />

          {/* Start project button */}
          <div className="flex justify-center pt-2">
            <Button type="button" variant="primary" disabled={form.isStartDisabled} onClick={form.onStart}>
              {t('common.start')}
            </Button>
          </div>
        </form>
      </div>
    </NewAppLayout>
  );
}