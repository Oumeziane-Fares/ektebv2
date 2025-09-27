import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useState } from 'react';
import axios from 'axios';
import Input from '@/components/ui/common/Input';
import Label from '@/components/ui/common/Label';
import Button from '@/components/ui/common/Button';
import CheckBox from '@/components/ui/common/CheckBox';
import { FacebookIcon } from '@/components/icons';

interface SocialMediaPlatform {
  name: string;
  id: string | null;
  checked: boolean;
  color: string;
}

interface Video {
  id: number;
  meta: {
    title?: string;
    description?: string;
    final_video?: string;
  };
  platform_id: number;
}

interface SocialMedia {
  facebook_id?: string | null;
  instagram_id?: string | null;
  twitter_id?: string | null;
  tiktok_id?: string | null;
  youtube_id?: string | null;
  brand_id?: string | null;
}

export default function SocialMediaShare({ video, socialMedia }: { video: Video; socialMedia: SocialMedia }) {
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState(video?.meta?.title || '');
    const [description, setDescription] = useState(video?.meta?.description || '');
    const [postDate, setPostDate] = useState(new Date());
    const [postTime, setPostTime] = useState(new Date());
    
    // Initialize social media platforms with brand colors
    const [platforms, setPlatforms] = useState<SocialMediaPlatform[]>([
        { name: 'facebook', id: socialMedia?.facebook_id || null, checked: !!socialMedia?.facebook_id, color: '#1877F2' },
        { name: 'instagram', id: socialMedia?.instagram_id || null, checked: !!socialMedia?.instagram_id, color: '#E4405F' },
        { name: 'twitter', id: socialMedia?.twitter_id || null, checked: !!socialMedia?.twitter_id, color: '#1DA1F2' },
        { name: 'youtube', id: socialMedia?.youtube_id || null, checked: !!socialMedia?.youtube_id, color: '#FF0000' },
        { name: 'tiktok', id: socialMedia?.tiktok_id || null, checked: !!socialMedia?.tiktok_id, color: '#000000' },
    ]);
    
    // Toggle platform selection
    const togglePlatform = (index: number) => {
        const updatedPlatforms = [...platforms];
        // Only allow checking if ID exists
        if (!updatedPlatforms[index].id && !updatedPlatforms[index].checked) {
            return;
        }
        updatedPlatforms[index].checked = !updatedPlatforms[index].checked;
        setPlatforms(updatedPlatforms);
    };
    
    // Format date for API
    const formatDate = (date: Date) => {
        return date.toISOString().split('T')[0];
    };
    
    // Format time for API
    const formatTime = (date: Date) => {
        return date.toTimeString().substring(0, 5);
    };
    
    // Handle form submission
    const handleSubmit = async () => {
        try {
            setLoading(true);
            
            // Prepare selected platforms
            const selectedPlatforms: Record<string, string> = {};
            platforms.forEach(platform => {
                if (platform.checked && platform.id) {
                    selectedPlatforms[platform.name] = platform.id;
                }
            });
            
            // Check if at least one platform is selected
            if (Object.keys(selectedPlatforms).length === 0) {
                alert(t('videos.selectAtLeastOnePlatform'));
                setLoading(false);
                return;
            }
            
            // Prepare data for API
            const data = {
                project_id: video.id,
                title: title,
                description: description,
                post_date: formatDate(postDate),
                post_time: formatTime(postTime),
                platforms: selectedPlatforms
            };
            
            // Call API to publish to social media
            const response = await axios.post(route('videos.social-media-publish'), data);
            
            if (response.data.success) {
                if (response.data.partial) {
                    alert(response.data.message);
                } else {
                    alert(response.data.message);
                }
            } else {
                alert(response.data.message);
            }
        } catch (error) {
            console.error('Error publishing to social media:', error);
            alert(t('videos.errorPublishingSocialMedia'));
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <NewAppLayout>
            <Head title={t('videos.socialMediaShare')} />
            
            <div className="container mx-auto p-4">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h1 className="text-2xl font-bold mb-6 text-center border-b pb-4">{t('videos.socialMediaShare')}</h1>
                    
                    <div className="flex flex-col md:flex-row gap-8">
                        {/* Right column - Video player */}
                        <div className="md:w-1/2">
                            <div className="bg-gray-50 rounded-lg p-4 shadow-md">
                                <h2 className="text-lg font-semibold mb-3 flex items-center">
                                    {t('videos.finalVideo')}
                                </h2>
                                {video?.meta?.final_video ? (
                                    <div className="aspect-w-16 aspect-h-9">
                                        <video
                                            src={video.meta.final_video}
                                            controls
                                            className="w-full rounded-md shadow-md max-h-[400px] object-contain bg-black"
                                        />
                                    </div>
                                ) : (
                                    <div className="bg-gray-200 rounded-md h-64 flex items-center justify-center shadow-inner">
                                        {t('videos.noFinalVideo')}
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        {/* Left column - Social media options */}
                        <div className="md:w-1/2">
                            <div className="bg-white rounded-lg p-6 border border-gray-100 shadow-md">
                                <h2 className="text-lg font-semibold mb-4 flex items-center">
                                    {t('videos.socialMediaPlatforms')}
                                </h2>
                                
                                {/* Platform selection */}
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    {platforms.map((platform, index) => (
                                        platform.id ? (
                                            <div 
                                                key={platform.name}
                                                className={`flex items-center p-4 rounded-lg cursor-pointer shadow-sm transition-all flex gap-2 justify-between ${
                                                    platform.checked 
                                                        ? `border-2 border-${platform.name}-500` 
                                                        : 'border border-gray-200'
                                                }`}
                                                onClick={() => togglePlatform(index)}
                                                style={{
                                                    borderColor: platform.checked ? platform.color : '',
                                                    backgroundColor: platform.checked ? `${platform.color}10` : ''
                                                }}
                                            >
                                                <div 
                                                    className="mr-3 p-2 rounded-full" 
                                                    style={{ 
                                                        backgroundColor: platform.color,
                                                        color: ['twitter', 'facebook'].includes(platform.name) ? 'white' : (platform.name === 'tiktok' ? 'white' : 'white')
                                                    }}
                                                >
                                                    <FacebookIcon size={20} />
                                                </div>
                                                <span className="capitalize font-medium">{platform.name}</span>
                                                <CheckBox 
                                                    checked={platform.checked}
                                                    onChange={() => {}}
                                                    className="ml-auto"
                                                />
                                            </div>
                                        ) : null
                                    ))}
                                </div>
                                
                                {/* Form section with enhanced styling */}
                                <div className="bg-gray-50 rounded-lg p-5 mt-6 shadow-inner border border-gray-200">
                                    <h3 className="text-md font-semibold mb-4 text-gray-700 border-b pb-2">{t('videos.contentDetails')}</h3>
                                    
                                    {/* Title field */}
                                    <div className="mb-5">
                                        <Label htmlFor="title" className="text-sm font-medium text-gray-700">{t('videos.title')}</Label>
                                        <Input
                                            id="title"
                                            type="text"
                                            value={title}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
                                            className="w-full mt-1 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                                            placeholder={t('videos.enterTitle')}
                                        />
                                    </div>
                                    
                                    {/* Description field */}
                                    <div className="mb-5">
                                        <Label htmlFor="description" className="text-sm font-medium text-gray-700">{t('videos.description')}</Label>
                                        <textarea
                                            id="description"
                                            value={description}
                                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                                            rows={4}
                                            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                                            placeholder={t('videos.enterDescription')}
                                        />
                                    </div>
                                    
                                    {/* Schedule section */}
                                    <div className="mb-5">
                                        <h4 className="text-sm font-semibold mb-3 text-gray-600">{t('videos.schedulePublication')}</h4>
                                        <div className="flex flex-col sm:flex-row gap-4 mb-2 bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                                            <div className="sm:w-1/2">
                                                <Label htmlFor="postDate" className="text-sm font-medium text-gray-700">{t('videos.postDate')}</Label>
                                                <Input
                                                    id="postDate"
                                                    type="date"
                                                    value={formatDate(postDate)}
                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPostDate(new Date(e.target.value))}
                                                    className="w-full mt-1 shadow-sm"
                                                    min={formatDate(new Date())}
                                                />
                                            </div>
                                            <div className="sm:w-1/2">
                                                <Label htmlFor="postTime" className="text-sm font-medium text-gray-700">{t('videos.postTime')}</Label>
                                                <Input
                                                    id="postTime"
                                                    type="time"
                                                    value={formatTime(postTime)}
                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                        const newTime = new Date();
                                                        const [hours, minutes] = e.target.value.split(':');
                                                        newTime.setHours(parseInt(hours), parseInt(minutes));
                                                        setPostTime(newTime);
                                                    }}
                                                    className="w-full mt-1 shadow-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Publish button */}
                                <div className="mt-6">
                                    <Button
                                        onClick={handleSubmit}
                                        variant="primary"
                                        className="w-full py-3 text-lg font-medium shadow-lg hover:shadow-xl transition-all"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center">
                                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                {t('common.loading')}
                                            </span>
                                        ) : (
                                            t('videos.publishToSocialMedia')
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </NewAppLayout>
    );
}
