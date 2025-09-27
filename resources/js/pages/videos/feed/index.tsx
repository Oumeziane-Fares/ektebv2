import React, { useState, useEffect, useCallback } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import Alert from '@/components/ui/common/Alert';
import Checkbox from '@/components/ui/common/CheckBox';
import Button from '@/components/ui/common/Button';
import { PlusIcon } from '@/icons/index';

interface VideoFeedMeta {
  video_url: string;
  link: string;
  title_ar?: string;
  title_en?: string;
  title_tr?: string;
  description_ar?: string;
  description_en?: string;
  description_tr?: string;
  source?: string;
  location?: string;
  language?: string;
  start_time?: string;
  end_time?: string;
  [key: string]: any; // Add index signature to allow string indexing
}

interface VideoFeed {
  id: number;
  status: number;
  meta: VideoFeedMeta;
  created_at: string;
  updated_at: string;
}

interface PaginationData {
  total: number;
  page: number;
  per_page: number;
  last_page: number;
}

interface Platform {
  id: number;
  name: string;
  selected?: boolean;
}

const VideoFeedIndex: React.FC = () => {
  const { t } = useTranslation();
  // Get user language from Inertia page props
  const { props } = usePage<{ auth?: { user?: { language?: string } } }>();
  const userLanguage = props?.auth?.user?.language || 'ar';
  
  const [feeds, setFeeds] = useState<VideoFeed[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    per_page: 50,
    last_page: 1,
  });
  const [alert, setAlert] = useState<{show: boolean, variant: 'success' | 'error', title: string, message: string}>({
    show: false,
    variant: 'success',
    title: '',
    message: ''
  });
  const [showPlatformsModal, setShowPlatformsModal] = useState<boolean>(false);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [selectedFeedId, setSelectedFeedId] = useState<number | null>(null);
  const [loadingPlatforms, setLoadingPlatforms] = useState<boolean>(false);
  const [skipCutting, setSkipCutting] = useState<boolean>(true);
  const [skipTranscription, setSkipTranscription] = useState<boolean>(false);
  const [directMontage, setDirectMontage] = useState<boolean>(false);

  // Fetch platforms from the server
  const fetchPlatforms = useCallback(async () => {
    setLoadingPlatforms(true);
    try {
      const { data } = await axios.get('/api/platforms');
      if (data && Array.isArray(data)) {
        setPlatforms(data.map(platform => ({ ...platform, selected: false })));
      }
    } catch (error) {
      console.error('Error fetching platforms:', error);
      showAlert('error', t('alerts.errorTitle'), t('alerts.errorTitle'));
    } finally {
      setLoadingPlatforms(false);
    }
  }, [t]);

  // Fetch video feeds
  const fetchFeeds = useCallback(async (page: number = 1) => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/videos/feed', {
        params: {
          page,
          per_page: pagination.per_page,
        },
      });
      
      if (data.items && Array.isArray(data.items)) {
        setFeeds(data.items);
        setPagination({
          total: data.total || 0,
          page: data.page || 1,
          per_page: data.per_page || 50,
          last_page: data.last_page || 1,
        });
      } else {
        setFeeds([]);
      }
    } catch (error) {
      console.error('Error fetching feeds:', error);
      showAlert('error', t('alerts.errorTitle'), t('alerts.errorTitle'));
    } finally {
      setLoading(false);
    }
  }, [pagination.per_page, t]);

  // Initial load
  useEffect(() => {
    fetchFeeds();
  }, [fetchFeeds]);

  // Show alert message
  const showAlert = (variant: 'success' | 'error', title: string, message: string) => {
    setAlert({
      show: true,
      variant,
      title,
      message
    });
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      setAlert(prev => ({ ...prev, show: false }));
    }, 5000);
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= pagination.last_page) {
      fetchFeeds(newPage);
    }
  };

  // Open platform selection modal
  const openPlatformModal = (feedId: number) => {
    setSelectedFeedId(feedId);
    fetchPlatforms();
    // Reset checkboxes to default values
    setSkipCutting(true);
    setSkipTranscription(false);
    setDirectMontage(false);
    setShowPlatformsModal(true);
  };

  // Handle platform selection
  const handlePlatformSelect = (platformId: number) => {
    setPlatforms(prevPlatforms => 
      prevPlatforms.map(platform => 
        platform.id === platformId 
          ? { ...platform, selected: !platform.selected } 
          : platform
      )
    );
  };

  // Start using the selected platforms - send data to VideoController store method
  const startUsingFeed = () => {
    if (!selectedFeedId) return;
    
    // Find the selected feed
    const selectedFeed = feeds.find(feed => feed.id === selectedFeedId);
    if (!selectedFeed) return;
    
    // Get selected platform IDs
    const selectedPlatformIds = platforms
      .filter(platform => platform.selected)
      .map(platform => platform.id);
      
    if (selectedPlatformIds.length === 0) return;
    
    try {
      // Format date properly as Y-m-d
      const date = new Date(selectedFeed.created_at);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const createdDate = `${year}-${month}-${day}`;
      
      // Create FormData object as required by the server
      const formData = new FormData();
      
      // Add source URL to form data
      formData.append('source_urls[]', selectedFeed.meta.link);
      
      // Add platforms to form data
      selectedPlatformIds.forEach(platformId => {
        formData.append('platforms[]', String(platformId));
      });
      
      // Add other fields with proper validation
      const language = selectedFeed.meta.language || 'ar';
      formData.append('original_lang', language);
      formData.append('source', selectedFeed.meta.source || '');
      formData.append('location', selectedFeed.meta.location || '');
      formData.append('start_time', selectedFeed.meta.start_time || '00:00:00');
      formData.append('end_time', selectedFeed.meta.end_time || '');
      formData.append('date', createdDate);
      
      // Add boolean flags
      formData.append('skip_cutting', skipCutting ? '1' : '0');
      formData.append('skip_transcription', skipTranscription ? '1' : '0');
      formData.append('direct_montage', directMontage ? '1' : '0');
      
      // Use router.post from Inertia instead of axios.post
      router.post('/videos', formData, {
        preserveScroll: true,
        forceFormData: true,
        onSuccess: () => {
          // Show success message
          showAlert(
            'success', 
            t('alerts.successTitle'), 
            t('feed.videoCreated')
          );
          
          // Close the modal
          setShowPlatformsModal(false);
          
          // Reset platform selections
          setPlatforms(platforms.map(platform => ({ ...platform, selected: false })));
        },
        onError: (errors) => {
          console.error('Error creating video project:', errors);
          showAlert('error', t('alerts.errorTitle'), t('alerts.videoCreateError'));
        }
      });
    } catch (error) {
      console.error('Error creating video project:', error);
      showAlert('error', t('alerts.errorTitle'), t('alerts.videoCreateError'));
    }
  };

  // Get the title and description based on user language
  const getLocalizedContent = (feed: VideoFeed, field: 'title' | 'description') => {
    const languageFields = {
      ar: `${field}_ar`,
      en: `${field}_en`,
      tr: `${field}_tr`,
    };
    
    const langField = languageFields[userLanguage as keyof typeof languageFields];
    
    // Return content in user's language, or fall back to another language if that's empty
    return feed.meta[langField as keyof VideoFeedMeta] || 
           feed.meta[languageFields.ar] || 
           feed.meta[languageFields.en] || 
           feed.meta[languageFields.tr] || '';
  };

  return (
    <NewAppLayout>
      <Head title={t('navigation.feedIndex')} />
      
      <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
        {alert.show && (
          <Alert 
            variant={alert.variant}
            title={alert.title}
            message={alert.message}
            dismissible
            onClose={() => setAlert(prev => ({ ...prev, show: false }))}
          />
        )}
        
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-lg font-bold">{t('navigation.feedIndex')}</h1>
        </div>

        {loading ? (
          <div className="text-center py-8">{t('common.loading')}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {feeds.map(feed => (
              <div 
                key={feed.id} 
                className="border rounded-3xl overflow-hidden bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
              >
                {feed.meta?.video_url && (
                  <div className="w-full aspect-video overflow-hidden bg-black">
                    <video 
                      controls 
                      className="w-full h-full object-contain"
                      src={feed.meta.video_url}
                      poster=""
                    />
                  </div>
                )}
                
                <div className="p-4">
                  <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">
                    {getLocalizedContent(feed, 'title')}
                  </h3>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                    {getLocalizedContent(feed, 'description')}
                  </p>
                  
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      startIcon={<PlusIcon />}
                      onClick={() => openPlatformModal(feed.id)}
                    >
                      {t('feed.useThisContent')}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {pagination.last_page > 1 && (
          <div className="flex justify-center items-center mt-6 gap-3">
            <Button 
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              {t('common.previous')}
            </Button>
            <span className="text-sm">
              {pagination.page} / {pagination.last_page}
            </span>
            <Button 
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.last_page}
            >
              {t('common.next')}
            </Button>
          </div>
        )}
        
        {/* Platform Selection Modal */}
        {showPlatformsModal && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-999">
            <div className="bg-white dark:bg-gray-800 rounded-lg w-11/12 max-w-md max-h-[90vh] overflow-y-auto shadow-lg dark:text-gray-300">
              <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-medium">{t('feed.selectPlatforms')}</h2>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowPlatformsModal(false)}
                >
                  ×
                </Button>
              </div>
              
              <div className="p-4">
                {loadingPlatforms ? (
                  <div className="text-center py-4">{t('common.loading')}</div>
                ) : (
                  <>
                    <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
                      <h3 className="font-medium mb-2">{t('feed.selectPlatformsLabel')}</h3>
                      {platforms.map(platform => (
                        <div key={platform.id} className="flex items-center w-fit gap-2 justify-start">
                          <Checkbox 
                            checked={platform.selected || false}
                            onChange={() => handlePlatformSelect(platform.id)}
                          />
                          <span className="text-gray-800 dark:text-gray-200">{platform.name}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                      <h3 className="font-medium mb-3">{t('feed.processingOptions')}</h3>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Checkbox 
                            checked={skipCutting}
                            onChange={() => setSkipCutting(!skipCutting)}
                          />
                          <span className="text-gray-800 dark:text-gray-200">{t('feed.skipCutting')}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Checkbox 
                            checked={skipTranscription}
                            onChange={() => setSkipTranscription(!skipTranscription)}
                          />
                          <span className="text-gray-800 dark:text-gray-200">{t('feed.skipTranscription')}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Checkbox 
                            checked={directMontage}
                            onChange={() => setDirectMontage(!directMontage)}
                          />
                          <span className="text-gray-800 dark:text-gray-200">{t('feed.directMontage')}</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
              
              <div className="flex justify-end gap-2 p-4 border-t border-gray-200 dark:border-gray-700">
                <Button 
                  variant="outline"
                  onClick={() => setShowPlatformsModal(false)}
                >
                  {t('common.cancel')}
                </Button>
                <Button 
                  variant="primary"
                  onClick={startUsingFeed}
                  disabled={!platforms.some(p => p.selected)}
                >
                  {t('common.start')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </NewAppLayout>
  );
};

export default VideoFeedIndex;