import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import Button from "../../components/ui/button/Button";
import LinkButton from "../../components/ui/button/LinkButton";
import { ChevronRightIcon, ChevronLeftIcon, CloseIcon, PlayIcon } from "../../components/icons";
import { Input, Label, Select, DatePicker } from '../../components/ui/form';
import { useProjectForm } from '../../hooks/use-project-form';
import ToggleSwitch from '../../components/ui/form/ToggleSwitch';
import { newsLanguages } from '../../helpers/languages';

interface Customer {
  id: number;
  display_name: string;
}

interface NewProjectProps {
  customers: Customer[];
}

export default function NewProject({ customers }: NewProjectProps) {
  const { t, i18n } = useTranslation();
  const { 
    formData, 
    errors, 
    isLoading,
    durationError,
    handleChange, 
    setFieldValue,
    handleDateChange,
    handleSubmit
  } = useProjectForm(customers);

  return (
    <NewAppLayout>
      <Head title={t('projects.new.title') || 'New Project'} />
      
      <div className="space-y-6">
        {/* Header section: page title and back button */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('projects.new.title') || 'New Project'}
          </h1>
          <div className="flex items-center gap-4">
            <LinkButton
              href="/projects"
              variant="outline"
              startIcon={i18n.language === 'ar' ? <ChevronRightIcon className="size-5" /> : <ChevronLeftIcon className="size-5" />}
            >
              {t('common.back') || 'Back'}
            </LinkButton>
          </div>
        </div>
        
        {/* Form section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Video URL Field */}
              <div>
                <Label htmlFor="videoUrl">
                  {t('projects.videoUrl') || 'Video URL'}
                </Label>
                <Input
                  type="text"
                  id="videoUrl"
                  name="videoUrl"
                  value={formData.videoUrl}
                  onChange={handleChange}
                  placeholder={t('projects.videoUrlPlaceholder') || 'Enter YouTube video URL'}
                  error={!!errors.videoUrl}
                  hint={errors.videoUrl}
                  disabled={isLoading}
                />
                {durationError && (
                  <p className="mt-1 text-sm text-red-500">
                    {t('projects.errors.durationFetchFailed') || durationError}
                  </p>
                )}
                {isLoading && (
                  <p className="mt-1 text-sm text-blue-500">
                    {t('projects.loading') || 'Loading video information...'}
                  </p>
                )}
              </div>

              {/* Row 1: Media Platform and Original Language */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Media Platform Field */}
                <div>
                  <Label htmlFor="customerId">
                    {t('projects.mediaPlatform') || 'Media Platform'}
                  </Label>
                  <Select
                    id="customerId"
                    name="customerId"
                    value={formData.customerId}
                    onChange={(value) => setFieldValue('customerId', value)}
                    placeholder={t('projects.selectMediaPlatform') || 'Select Media Platform'}
                    options={customers.map((customer) => ({
                      value: customer.id.toString(),
                      label: customer.display_name
                    }))}
                    error={!!errors.customerId}
                    hint={errors.customerId}
                  />
                </div>
                
                {/* Original Language Field */}
                <div>
                  <Label htmlFor="language">
                    {t('projects.originalLanguage') || 'Original Language'}
                  </Label>
                  <Select
                    id="language"
                    name="language"
                    value={formData.language}
                    onChange={(value) => setFieldValue('language', value)}
                    placeholder={t('projects.selectLanguage') || 'Select Language'}
                    options={newsLanguages.map((lang) => ({
                      value: lang.code,
                      label: lang.name
                    }))}
                    error={!!errors.language}
                    hint={errors.language}
                  />
                </div>
              </div>
              
              {/* Row 2: Source and Geographic Location */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Source Field */}
                <div>
                  <Label htmlFor="source">
                    {t('projects.source') || 'Source'}
                  </Label>
                  <Input
                    type="text"
                    id="source"
                    name="source"
                    value={formData.source}
                    onChange={handleChange}
                    placeholder={t('projects.sourcePlaceholder') || 'Enter source'}
                    error={!!errors.source}
                    hint={errors.source}
                  />
                </div>
                
                {/* Geographic Location Field */}
                <div>
                  <Label htmlFor="location">
                    {t('projects.location') || 'Geographic Location'}
                  </Label>
                  <Input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder={t('projects.locationPlaceholder') || 'Enter location'}
                    error={!!errors.location}
                    hint={errors.location}
                  />
                </div>
              </div>
              
              {/* Row 3: Date Field */}
              <div>
                <Label htmlFor="date">
                  {t('projects.date') || 'Date'}
                </Label>
                <DatePicker
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleDateChange}
                  error={!!errors.date}
                  hint={errors.date}
                />
              </div>

              {/* Time fields row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Start Time Field */}
                <div>
                  <Label htmlFor="startTime">
                    {t('projects.startTime') || 'Start Time'}
                  </Label>
                  <Input
                    type="text"
                    id="startTime"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    placeholder="00:00:00"
                    error={!!errors.startTime}
                    hint={errors.startTime}
                  />
                </div>

                {/* End Time Field */}
                <div>
                  <Label htmlFor="endTime">
                    {t('projects.endTime') || 'End Time'}
                  </Label>
                  <Input
                    type="text"
                    id="endTime"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    placeholder="00:00:00"
                    error={!!errors.endTime}
                    hint={errors.endTime}
                  />
                </div>
              </div>

              {/* Project Options section */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  {t('projects.options.title') || 'Project Options'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Video Cutting Toggle */}
                  <div>
                    <ToggleSwitch
                      label={t('projects.options.videoCutting') || 'Video Cutting'}
                      defaultChecked={true}
                      onChange={(checked) => setFieldValue('need_cut', checked ? "1" : "0")}
                    />
                  </div>
                  
                  {/* Video Analysis Toggle */}
                  <div>
                    <ToggleSwitch
                      label={t('projects.options.videoAnalysis') || 'Video Analysis'}
                      defaultChecked={true}
                      onChange={(checked) => setFieldValue('need_analyze', checked ? "1" : "0")}
                    />
                  </div>
                  
                  {/* Video Translation Toggle */}
                  <div>
                    <ToggleSwitch
                      label={t('projects.options.videoTranslation') || 'Video Translation'}
                      defaultChecked={true}
                      onChange={(checked) => setFieldValue('need_translate', checked ? "1" : "0")}
                    />
                  </div>
                  
                  {/* Create Descriptive Titles Toggle */}
                  <div>
                    <ToggleSwitch
                      label={t('projects.options.metadataCreation') || 'Create Descriptive Titles'}
                      defaultChecked={true}
                      onChange={(checked) => setFieldValue('need_metadata', checked ? "1" : "0")}
                    />
                  </div>
                </div>
              </div>

              {/* Submit and Cancel Buttons section */}
              <div className="flex flex-wrap items-center justify-end gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                <LinkButton
                  href="/projects"
                  variant="outline"
                  startIcon={<CloseIcon className="size-5" />}
                  className="w-full sm:w-auto"
                >
                  {t('common.cancel') || 'Cancel'}
                </LinkButton>
                <Button
                  type="submit"
                  variant="primary"
                  startIcon={<PlayIcon className="size-5" />}
                  className="w-full sm:w-auto"
                >
                  {t('projects.new.submit') || 'Create Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </NewAppLayout>
  );
}