import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import Input from '@/components/ui/common/Input';
import LanguageSelect from '@/components/ui/common/LanguageSelect';
import Checkbox from '@/components/ui/common/CheckBox';
import Alert from '@/components/ui/common/Alert';
import Button from '@/components/ui/common/Button';
import { LanguageIcon, CloseIcon } from '@/icons/index';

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
}

interface VideoFeed {
  id: number;
  status: number;
  meta: VideoFeedMeta;
  created_at: string;
  updated_at: string;
  selected?: boolean;
  isEdited?: boolean;
  displayLanguage?: 'ar' | 'en' | 'tr';
}

interface PaginationData {
  total: number;
  page: number;
  per_page: number;
  last_page: number;
}

const VideoFeedControl: React.FC = () => {
  const { t } = useTranslation();
  const [feeds, setFeeds] = useState<VideoFeed[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    per_page: 50,
    last_page: 1,
  });
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [currentFeedId, setCurrentFeedId] = useState<number | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<'ar' | 'en' | 'tr'>('ar');
  const [alert, setAlert] = useState<{show: boolean, variant: 'success' | 'error', title: string, message: string}>({
    show: false,
    variant: 'success',
    title: '',
    message: ''
  });
  
  // Create a mutable ref to track edited feeds
  const editedFeeds = useRef<Map<number, VideoFeed>>(new Map());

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
        setFeeds(data.items.map((feed: VideoFeed) => ({ ...feed, selected: false, isEdited: false, displayLanguage: 'ar' })));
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

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= pagination.last_page) {
      fetchFeeds(newPage);
    }
  };

  // Handle feed selection
  const handleSelectFeed = (id: number, checked: boolean) => {
    setFeeds(prevFeeds => 
      prevFeeds.map(feed => 
        feed.id === id ? { ...feed, selected: checked } : feed
      )
    );
    
    setSelectedIds(prevIds => {
      if (checked) {
        return [...prevIds, id];
      } else {
        return prevIds.filter(i => i !== id);
      }
    });
  };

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

  // Handle field change
  const handleFieldChange = async (id: number, field: string, value: string, saveImmediately = false) => {
    setFeeds(prevFeeds => {
      return prevFeeds.map(feed => {
        if (feed.id === id) {
          const updatedFeed = { 
            ...feed,
            isEdited: true,
            meta: { 
              ...feed.meta,
              [field]: value
            }
          };
          
          // Store the edited feed in the ref
          editedFeeds.current.set(id, updatedFeed);
          
          return updatedFeed;
        }
        return feed;
      });
    });

    // If this is from language selector, save immediately
    if (saveImmediately) {
      const feed = feeds.find(f => f.id === id);
      if (feed) {
        const updatedFeed = {
          ...feed,
          meta: {
            ...feed.meta,
            [field]: value
          }
        };
        
        await saveChanges([{
          id: id,
          status: updatedFeed.status,
          meta: updatedFeed.meta
        }]);
      }
    }
  };

  // Handle status change
  const handleStatusChange = (id: number, status: number) => {
    setFeeds(prevFeeds => {
      return prevFeeds.map(feed => {
        if (feed.id === id) {
          const updatedFeed = { 
            ...feed,
            status,
            isEdited: true
          };
          
          // Store the edited feed in the ref
          editedFeeds.current.set(id, updatedFeed);
          
          return updatedFeed;
        }
        return feed;
      });
    });
  };

  // Save specific changes
  const saveChanges = async (records: any[]) => {
    try {
      const { data } = await axios.post('/api/videos/feed/update', {
        records: records
      });
      
      if (data.success) {
        showAlert('success', t('alerts.successTitle'), t('alerts.metaUpdateSuccess'));
        
        // Mark saved feeds as not edited
        setFeeds(prevFeeds => 
          prevFeeds.map(feed => {
            if (records.some(r => r.id === feed.id)) {
              return { ...feed, isEdited: false };
            }
            return feed;
          })
        );
        
        // Remove from edited feeds ref
        records.forEach(record => {
          editedFeeds.current.delete(record.id);
        });
        
        return true;
      } else {
        showAlert('error', t('alerts.errorTitle'), t('alerts.errorUpdatingMeta'));
        return false;
      }
    } catch (error) {
      console.error('Error saving changes:', error);
      showAlert('error', t('alerts.errorTitle'), t('alerts.errorUpdatingMeta'));
      return false;
    }
  };

  // Save all changes
  const saveAllChanges = async () => {
    if (editedFeeds.current.size === 0) {
      showAlert('error', t('alerts.warningTitle'), t('alerts.noChangesToSave'));
      return;
    }
    
    setIsSaving(true);
    try {
      const recordsToUpdate = Array.from(editedFeeds.current.values()).map(feed => ({
        id: feed.id,
        status: feed.status,
        meta: feed.meta
      }));
      
      await saveChanges(recordsToUpdate);
      
      // Clear the edited feeds ref
      editedFeeds.current.clear();
    } finally {
      setIsSaving(false);
    }
  };

  // Delete selected feeds
  const deleteSelected = async () => {
    if (selectedIds.length === 0) return;
    
    setIsDeleting(true);
    try {
      const { data } = await axios.delete('/api/videos/feed', {
        data: {
          ids: selectedIds
        }
      });
      
      if (data.success) {
        showAlert('success', t('alerts.successTitle'), `${data.count} ${t('common.delete').toLowerCase()} ${t('common.successfully')}`);
        setSelectedIds([]);
        fetchFeeds(pagination.page);
      } else {
        showAlert('error', t('alerts.errorTitle'), t('alerts.errorTitle'));
      }
    } catch (error) {
      console.error('Error deleting feeds:', error);
      showAlert('error', t('alerts.errorTitle'), t('alerts.errorTitle'));
    } finally {
      setIsDeleting(false);
    }
  };

  // Save language settings from modal
  const saveLanguageSettings = () => {
    if (!currentFeedId) return;
    
    const feed = feeds.find(feed => feed.id === currentFeedId);
    if (feed) {
      saveChanges([{
        id: feed.id,
        status: feed.status,
        meta: feed.meta
      }]);
    }
    
    closeModal();
  };
  
  // Close modal
  const closeModal = () => {
    setModalOpen(false);
    setCurrentFeedId(null);
  };

  // Get current feed for the modal
  const getCurrentFeed = () => {
    return feeds.find(feed => feed.id === currentFeedId);
  };

  // Format date to show only date without time
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
    } catch (e) {
      return dateString;
    }
  };

  // Render the status tab for a feed
  const renderStatusTab = (feed: VideoFeed) => {
    return (
      <div className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
        <button 
          className={`px-3 py-1.5 text-xs font-medium transition-colors ${
            feed.status === 1 
              ? 'bg-brand-500 text-white' 
              : 'bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
          onClick={() => handleStatusChange(feed.id, 1)}
        >
          {t('feed.draft')}
        </button>
        <button 
          className={`px-3 py-1.5 text-xs font-medium transition-colors ${
            feed.status === 2 
              ? 'bg-brand-500 text-white' 
              : 'bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
          onClick={() => handleStatusChange(feed.id, 2)}
        >
          {t('feed.published')}
        </button>
        <button 
          className={`px-3 py-1.5 text-xs font-medium transition-colors ${
            feed.status === 3 
              ? 'bg-brand-500 text-white' 
              : 'bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
          onClick={() => handleStatusChange(feed.id, 3)}
        >
          {t('feed.archived')}
        </button>
      </div>
    );
  };

  return (
    <NewAppLayout>
      <Head title={t('navigation.feedControl')} />
      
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
        
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-lg font-bold">{t('navigation.feedControl')}</h1>
          
          <div className="flex gap-3">
            {selectedIds.length > 0 && (
              <Button 
                variant="red"
                size="sm" 
                onClick={deleteSelected}
                disabled={isDeleting}
              >
                {isDeleting ? t('common.processing') : `${t('common.delete')} (${selectedIds.length})`}
              </Button>
            )}
            
            <Button 
              variant="primary"
              size="sm"
              onClick={saveAllChanges}
              disabled={isSaving || editedFeeds.current.size === 0}
            >
              {isSaving ? t('common.updating') : t('videos.saveAllChanges')}
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">{t('common.loading')}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {feeds.map(feed => (
              <div 
                key={feed.id} 
                className={`border rounded-lg overflow-hidden bg-white ${
                  feed.isEdited ? 'border-brand-500 shadow-sm shadow-brand-100' : 'border-gray-200'
                } dark:bg-gray-800 dark:border-gray-700`}
              >
                <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex">
                    {renderStatusTab(feed)}
                  </div>
                  
                  <div className="pl-2">
                    <Checkbox 
                      checked={feed.selected || false}
                      onChange={(checked) => handleSelectFeed(feed.id, checked)}
                    />
                  </div>
                </div>
                
                {feed.meta?.video_url && (
                  <div className="relative w-full aspect-video overflow-hidden bg-black">
                    <div className="absolute top-2 left-2 z-10 flex gap-1">
                      {['ar', 'en', 'tr'].map((lang) => {
                        // Create a state variable to track the selected display language for each feed
                        const isActive = feed.displayLanguage === lang;
                        return (
                          <button
                            key={lang}
                            onClick={() => {
                              // Only change the display language, don't open modal
                              setFeeds(prevFeeds => 
                                prevFeeds.map(f => 
                                  f.id === feed.id ? { ...f, displayLanguage: lang as 'ar' | 'en' | 'tr' } : f
                                )
                              );
                            }}
                            className={`uppercase text-xs font-bold px-2 py-1 rounded ${
                              isActive 
                                ? 'bg-brand-500 text-white border border-brand-400'
                                : 'bg-white/80 backdrop-blur-sm text-gray-700 border border-gray-300'
                            } ${
                              (lang === 'ar' && feed.meta?.title_ar) || 
                              (lang === 'en' && feed.meta?.title_en) || 
                              (lang === 'tr' && feed.meta?.title_tr)
                                ? 'border-brand-400'
                                : ''
                            }`}
                          >
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                    <video 
                      controls 
                      className="w-full h-full object-contain"
                      src={feed.meta.video_url}
                      poster=""
                    />
                  </div>
                )}
                
                <div className="p-3">
                  <div className="mb-3">
                    <label htmlFor={`title-${feed.id}`} className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t('videos.title')}:</label>
                    <Input
                      id={`title-${feed.id}`}
                      type="text"
                      value={
                        feed.displayLanguage === 'ar' 
                          ? feed.meta?.title_ar || '' 
                          : feed.displayLanguage === 'en' 
                            ? feed.meta?.title_en || '' 
                            : feed.meta?.title_tr || ''
                      }
                      onChange={(e) => handleFieldChange(
                        feed.id, 
                        `title_${feed.displayLanguage || 'ar'}`, 
                        e.target.value
                      )}
                      className="h-8 text-sm"
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label htmlFor={`description-${feed.id}`} className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t('videos.video_description')}:</label>
                    <textarea
                      id={`description-${feed.id}`}
                      value={
                        feed.displayLanguage === 'ar' 
                          ? feed.meta?.description_ar || '' 
                          : feed.displayLanguage === 'en' 
                            ? feed.meta?.description_en || '' 
                            : feed.meta?.description_tr || ''
                      }
                      onChange={(e) => handleFieldChange(
                        feed.id, 
                        `description_${feed.displayLanguage || 'ar'}`, 
                        e.target.value
                      )}
                      className="w-full border border-gray-300 dark:border-gray-700 rounded-md p-2 min-h-[60px] resize-y text-sm dark:bg-gray-900 dark:text-gray-300"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div>
                      <label htmlFor={`source-${feed.id}`} className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t('videos.sourceName')}:</label>
                      <Input
                        id={`source-${feed.id}`}
                        type="text"
                        value={feed.meta?.source || ''}
                        onChange={(e) => handleFieldChange(feed.id, 'source', e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor={`language-${feed.id}`} className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t('videos.sourceLanguage')}:</label>
                      <LanguageSelect
                        value={feed.meta?.language || 'ar'}
                        onChange={(value) => handleFieldChange(feed.id, 'language', value, true)}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor={`location-${feed.id}`} className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t('videos.geo')}:</label>
                    <Input
                      id={`location-${feed.id}`}
                      type="text"
                      value={feed.meta?.location || ''}
                      onChange={(e) => handleFieldChange(feed.id, 'location', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  
                  <div className="flex gap-2 mt-3">
                    <div className="w-1/2">
                      <label htmlFor={`start-time-${feed.id}`} className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t('videos.startTime')}:</label>
                      <Input
                        id={`start-time-${feed.id}`}
                        type="text"
                        value={feed.meta?.start_time || '00:00:00'}
                        onChange={(e) => handleFieldChange(feed.id, 'start_time', e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                    
                    <div className="w-1/2">
                      <label htmlFor={`end-time-${feed.id}`} className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">{t('videos.endTime')}:</label>
                      <Input
                        id={`end-time-${feed.id}`}
                        type="text"
                        value={feed.meta?.end_time || ''}
                        onChange={(e) => handleFieldChange(feed.id, 'end_time', e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                  
                  <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      <span className="font-medium">{t('index.creationDate')}:</span> {formatDate(feed.created_at)}
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      startIcon={<LanguageIcon />}
                      onClick={() => {
                        setCurrentFeedId(feed.id);
                        setSelectedLanguage(feed.displayLanguage || 'ar');
                        setModalOpen(true);
                      }}
                    >
                      {t('userSettings.language')}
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
        
        {/* Language Settings Modal */}
        {modalOpen && currentFeedId && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-999">
            <div className="bg-white dark:bg-gray-800 rounded-lg w-11/12 max-w-2xl max-h-[90vh] overflow-y-auto shadow-lg dark:text-gray-300">
              <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-medium">{t('userSettings.language')}</h2>
                <Button 
                  variant="outline"
                  size="sm"
                  startIcon={<CloseIcon />}
                  onClick={closeModal}
                >
                  {t('common.close')}
                </Button>
              </div>
              
              <div className="p-4">
                <div className="flex mb-4">
                  <div className="w-full">
                    <div className="flex border border-gray-200 dark:border-gray-700 rounded-t-lg overflow-hidden">
                      <button 
                        className={`flex-1 p-2 text-center font-medium ${
                          selectedLanguage === 'ar' 
                            ? 'bg-brand-500 text-white' 
                            : 'bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800'
                        }`}
                        onClick={() => setSelectedLanguage('ar')}
                      >
                        {t('languages.ar')}
                      </button>
                      <button 
                        className={`flex-1 p-2 text-center font-medium ${
                          selectedLanguage === 'en' 
                            ? 'bg-brand-500 text-white' 
                            : 'bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800'
                        }`}
                        onClick={() => setSelectedLanguage('en')}
                      >
                        {t('languages.en')}
                      </button>
                      <button 
                        className={`flex-1 p-2 text-center font-medium ${
                          selectedLanguage === 'tr' 
                            ? 'bg-brand-500 text-white' 
                            : 'bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800'
                        }`}
                        onClick={() => setSelectedLanguage('tr')}
                      >
                        {t('languages.tr')}
                      </button>
                    </div>
                    
                    <div className="border border-t-0 border-gray-200 dark:border-gray-700 p-4 rounded-b-lg">
                      <div className="mb-4">
                        <label htmlFor={`modal-title-${selectedLanguage}`} className="block text-sm font-medium mb-1">{t('videos.title')}:</label>
                        <Input 
                          id={`modal-title-${selectedLanguage}`}
                          type="text" 
                          value={
                            selectedLanguage === 'ar'
                              ? getCurrentFeed()?.meta?.title_ar || ''
                              : selectedLanguage === 'en'
                              ? getCurrentFeed()?.meta?.title_en || ''
                              : getCurrentFeed()?.meta?.title_tr || ''
                          }
                          onChange={(e) => {
                            const field = `title_${selectedLanguage}`;
                            const feed = getCurrentFeed();
                            if (feed) {
                              handleFieldChange(feed.id, field, e.target.value);
                            }
                          }}
                        />
                      </div>
                      
                      <div className="mb-4">
                        <label htmlFor={`modal-description-${selectedLanguage}`} className="block text-sm font-medium mb-1">{t('videos.video_description')}:</label>
                        <textarea 
                          id={`modal-description-${selectedLanguage}`}
                          className="w-full border border-gray-300 dark:border-gray-700 rounded-md p-2 min-h-[150px] resize-y dark:bg-gray-900"
                          value={
                            selectedLanguage === 'ar'
                              ? getCurrentFeed()?.meta?.description_ar || ''
                              : selectedLanguage === 'en'
                              ? getCurrentFeed()?.meta?.description_en || ''
                              : getCurrentFeed()?.meta?.description_tr || ''
                          }
                          onChange={(e) => {
                            const field = `description_${selectedLanguage}`;
                            const feed = getCurrentFeed();
                            if (feed) {
                              handleFieldChange(feed.id, field, e.target.value);
                            }
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 p-4 border-t border-gray-200 dark:border-gray-700">
                <Button 
                  variant="outline"
                  onClick={closeModal}
                >
                  {t('common.cancel')}
                </Button>
                <Button 
                  variant="primary"
                  onClick={saveLanguageSettings}
                >
                  {t('common.save')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </NewAppLayout>
  );
};

export default VideoFeedControl;