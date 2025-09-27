import React, { useState, useRef } from 'react';
import { Head, useForm } from '@inertiajs/react';
import NewAppLayout from '@/layouts/NewAppLayout';
import LinkInput from '@/components/ui/common/LinkInput';
import Input from '@/components/ui/common/Input';
import MultiSelect from '@/components/ui/common/MultiSelect';
import DatePicker from '@/components/ui/common/DatePicker';
import Button from '@/components/ui/common/Button';
import { useTranslation } from 'react-i18next';
import { PlayIcon, PlusIcon, UploadIcon, DocumentIcon } from '@/components/icons';

// Define types
interface Platform {
  id: number;
  name: string;
}

interface CreatePageProps {
  platforms: Platform[];
}

const ArticlesCreate: React.FC<CreatePageProps> = ({ platforms }) => {
  const { t } = useTranslation();
  const [urlsCount, setUrlsCount] = useState(1);
  const [activeTab, setActiveTab] = useState<'url' | 'file'>('url');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedTitle, setExtractedTitle] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Transform platforms data for MultiSelect component
  const platformOptions = platforms.map((platform) => ({
    value: platform.id.toString(),
    text: platform.name,
  }));

  const { data, setData, post, processing, errors } = useForm({
    urls: [''],
    platforms: [] as string[],
    source: '',
    website: '',
    author: '',
    date: new Date().toISOString().split('T')[0], // Today's date in YYYY-MM-DD format
    title: '',
    article: '',
    file: null as File | null,
  });

  const handleUrlChange = (index: number, value: string) => {
    const newUrls = [...data.urls];
    newUrls[index] = value;
    setData('urls', newUrls);
  };

  const addUrlField = () => {
    setData('urls', [...data.urls, '']);
    setUrlsCount(urlsCount + 1);
  };

  const removeUrlField = (index: number) => {
    if (data.urls.length > 1) {
      const newUrls = data.urls.filter((_, i) => i !== index);
      setData('urls', newUrls);
      setUrlsCount(urlsCount - 1);
    }
  };

  const handlePlatformChange = (selected: string[]) => {
    setData('platforms', selected);
  };

  const handleDateChange = ([selectedDate]: Date[]) => {
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      setData('date', formattedDate);
    }
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setUploadedFile(file);
      setData('file', file);
    }
  };

  // Handle text extraction from file
  const extractTextFromFile = async () => {
    if (!uploadedFile) return;
    
    setIsExtracting(true);
    
    try {
      // Create FormData object to send the file
      const formData = new FormData();
      formData.append('file', uploadedFile);
      
      // Send file to backend for processing
      const response = await fetch(route('articles.extract-text'), {
        method: 'POST',
        body: formData,
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        
        if (result.success) {
          setExtractedTitle(result.title || '');
          setExtractedText(result.text || '');
          setData('title', result.title || '');
          setData('article', result.text || '');
        } else {
          console.error('Error extracting text:', result.error);
        }
      } else {
        console.error('Failed to extract text from file');
      }
    } catch (error) {
      console.error('Error processing file:', error);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Submit the form directly - upload_mode will be determined by backend
    post(route('articles.store'));
  };

  return (
    <NewAppLayout>
      <Head title={t('articles.create')} />
      
      <div className="container mx-auto px-4 py-6">
        <div className="mx-auto max-w-4xl">
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg ">
            <div className="p-8 border-b border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-1">
                {t('articles.newArticle')}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                {t('articles.fillDetailsBelow')}
              </p>
              
              {/* Tab Navigation */}
              <div className="flex border-b border-gray-200 dark:border-gray-700 -mx-8 px-8">
                <button
                  type="button"
                  className={`py-3 px-6 border-b-2 text-sm font-medium ${
                    activeTab === 'url'
                      ? 'border-brand-500 text-brand-500 dark:border-brand-400 dark:text-brand-400'
                      : 'border-transparent text-gray-500 hover:border-gray-300 dark:text-gray-400'
                  }`}
                  onClick={() => setActiveTab('url')}
                >
                  <span className="flex items-center gap-2">
                    <DocumentIcon size={16} />
                    {t('articles.fromUrl')}
                  </span>
                </button>
                <button
                  type="button"
                  className={`py-3 px-6 border-b-2 text-sm font-medium ${
                    activeTab === 'file'
                      ? 'border-brand-500 text-brand-500 dark:border-brand-400 dark:text-brand-400'
                      : 'border-transparent text-gray-500 hover:border-gray-300 dark:text-gray-400'
                  }`}
                  onClick={() => setActiveTab('file')}
                >
                  <span className="flex items-center gap-2">
                    <UploadIcon size={16} />
                    {t('articles.fromFile')}
                  </span>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Content Source - URL or File */}
            {activeTab === 'url' ? (
              <div className="pb-6 border-b border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                  {t('articles.urls')}
                </h3>
                
                <div className="space-y-4">
                  {data.urls.map((url, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex-grow">
                        <LinkInput
                          value={url}
                          onChange={(value) => handleUrlChange(index, value)}
                          placeholder={t('articles.enterUrl')}
                        />
                      </div>
                      
                      {data.urls.length > 1 && (
                        <Button
                          variant="danger-outline"
                          size="sm"
                          onClick={() => removeUrlField(index)}
                        >
                          {t('common.remove')}
                        </Button>
                      )}
                    </div>
                  ))}
                  
                  <div>
                    <Button
                      variant="outline"
                      onClick={addUrlField}
                      className="mt-2"
                    >
                      <span className="flex items-center gap-2">
                        <PlusIcon size={14} />
                        {t('articles.addAnotherUrl')}
                      </span>
                    </Button>
                  </div>
                  
                  {errors.urls && (
                    <div className="text-sm text-error-500 mt-1">{errors.urls}</div>
                  )}
                </div>
              </div>
            ) : (
              <div className="pb-6 border-b border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                  {t('articles.uploadFile')}
                </h3>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="flex-grow">
                      <div className="flex items-center">
                        <input
                          type="file"
                          id="file-upload"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          className="hidden"
                          accept=".doc,.docx,.txt,.rtf,.pdf"
                        />
                        <label
                          htmlFor="file-upload"
                          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                          <UploadIcon size={16} />
                          {t('articles.chooseFile')}
                        </label>
                        <span className="ml-3 text-sm text-gray-500 dark:text-gray-400">
                          {uploadedFile ? uploadedFile.name : t('articles.noFileSelected')}
                        </span>
                      </div>
                    </div>
                    
                    <Button
                      variant="primary"
                      disabled={!uploadedFile || isExtracting}
                      onClick={extractTextFromFile}
                    >
                      {isExtracting ? t('articles.extracting') : t('articles.extractText')}
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                        {t('articles.title')}
                      </label>
                      <Input
                        type="text"
                        value={extractedTitle}
                        onChange={(e) => {
                          setExtractedTitle(e.target.value);
                          setData('title', e.target.value);
                        }}
                        placeholder={t('articles.enterTitle')}
                        className="w-full"
                      />
                    </div>
                    
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                        {t('articles.content')}
                      </label>
                      <textarea
                        value={extractedText}
                        onChange={(e) => {
                          setExtractedText(e.target.value);
                          setData('article', e.target.value);
                        }}
                        placeholder={t('articles.enterContent')}
                        className="w-full h-64 p-3 rounded-lg border border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 text-sm dark:bg-gray-900 dark:border-gray-700 dark:text-white/90"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Platforms - Section */}
            <div className="pb-6 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                
                {t('articles.selectPlatforms')}
              </h3>
              
              <MultiSelect
                label={t('articles.platforms')}
                options={platformOptions}
                onChange={handlePlatformChange}
              />
              {errors.platforms && (
                <div className="text-sm text-error-500 mt-1">{errors.platforms}</div>
              )}
            </div>

            {/* Article Details - Section */}
            <div className="pb-6 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                
                {t('articles.additionalDetails')}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Source */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    {t('articles.source')}
                  </label>
                  <Input
                    type="text"
                    value={data.source}
                    onChange={(e) => setData('source', e.target.value)}
                    placeholder={t('articles.enterSource')}
                    className="w-full"
                  />
                  {errors.source && (
                    <div className="text-sm text-error-500 mt-1">{errors.source}</div>
                  )}
                </div>



                                {/* Date */}
                                <div>
                  <DatePicker
                    id="article-date"
                    label={t('articles.date')}
                    defaultDate={new Date(data.date)}
                    onChange={handleDateChange}
                  />
                  {errors.date && (
                    <div className="text-sm text-error-500 mt-1">{errors.date}</div>
                  )}
                </div>



                {/* Author */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    {t('articles.author')}
                  </label>
                  <Input
                    type="text"
                    value={data.author}
                    onChange={(e) => setData('author', e.target.value)}
                    placeholder={t('articles.enterAuthor')}
                    className="w-full"
                  />
                  {errors.author && (
                    <div className="text-sm text-error-500 mt-1">{errors.author}</div>
                  )}
                </div>

                {/* Website */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    {t('articles.website')}
                  </label>
                  <Input
                    type="text"
                    value={data.website}
                    onChange={(e) => setData('website', e.target.value)}
                    placeholder={t('articles.enterWebsite')}
                    className="w-full"
                  />
                  {errors.website && (
                    <div className="text-sm text-error-500 mt-1">{errors.website}</div>
                  )}
                </div>


              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 flex justify-center items-center">
              <Button
                variant="primary"
                startIcon={<PlayIcon />}
                type="submit"
                disabled={processing}
                className="px-6 py-2.5"
              >
                <span className="flex items-center">
                  {t('articles.startAnalysis')}
                </span>
              </Button>
            </div>
          </form>
          </div>
        </div>
      </div>
    </NewAppLayout>
  );
};

export default ArticlesCreate;