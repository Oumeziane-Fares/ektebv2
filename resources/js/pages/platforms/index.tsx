import { Head, Link, router, usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useState, useEffect } from 'react';
import Button from '@/components/ui/common/Button';
import Checkbox from '@/components/ui/common/CheckBox';
import Input from '@/components/ui/common/Input';
import { IconButton } from '@/components/ui/common';
import Alert from '@/components/ui/common/Alert';
import { EditIcon, TrashIcon } from '@/components/icons';

interface Platform {
    id: number;
    name: string;
    meta: {
        display_name: string;
        videos: number;
        video_feed: number;
        shorts: number;
        articles: number;
        article_feed: number;
        covers: number;
        tasks: number;
        compare: number;
        articles_prompt: string;
        format_date: string;
    };
}

interface Props {
    platforms: Platform[];
}

const dateFormatOptions = [
    { value: 'dd.mm.yyyy', label: 'dd.mm.yyyy' },
    { value: 'mm.dd.yyyy', label: 'mm.dd.yyyy' },
    { value: 'dd mmmmm yyyy', label: 'dd mmmmm yyyy' },
    { value: 'dddd mmmm yyyy', label: 'dddd mmmm yyyy' },
    { value: 'dddd mm yyyy', label: 'dddd mm yyyy' },
    { value: 'dd-mm-yyyy', label: 'dd-mm-yyyy' },
    { value: 'mm-dd-yyyy', label: 'mm-dd-yyyy' },
    { value: 'dd/mm/yyyy', label: 'dd/mm/yyyy' },
    { value: 'mm/dd/yyyy', label: 'mm/dd/yyyy' },
];

export default function PlatformsIndex({ platforms: initialPlatforms }: Props) {
    const { t } = useTranslation();
    const { props } = usePage<SharedProps>();
    const flash = props.message as { type?: 'success' | 'error' | 'warning'; titleKey?: string; messageKey?: string } | undefined;
    const [showFlash, setShowFlash] = useState(true);
    const [platforms, setPlatforms] = useState<Platform[]>(initialPlatforms);
    const [hasChanges, setHasChanges] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [showArticlePromptModal, setShowArticlePromptModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [platformToDelete, setPlatformToDelete] = useState<Platform | null>(null);
    const [currentPlatform, setCurrentPlatform] = useState<Platform | null>(null);
    
    // Reset dismissed state whenever a new flash message arrives
    useEffect(() => {
        setShowFlash(true);
    }, [flash]);
    
    const [formData, setFormData] = useState<{
        name: string;
        meta: {
            display_name: string;
            videos: number;
            video_feed: number;
            shorts: number;
            articles: number;
            article_feed: number;
            covers: number;
            tasks: number;
            compare: number;
            articles_prompt: string;
            format_date: string;
        }
    }>({
        name: '',
        meta: {
            display_name: '',
            videos: 0,
            video_feed: 0,
            shorts: 0,
            articles: 0,
            article_feed: 0,
            covers: 0,
            tasks: 0,
            compare: 0,
            articles_prompt: '',
            format_date: 'dd.mm.yyyy',
        },
    });

    const handleCheckboxChange = (platformId: number, service: keyof Pick<Platform['meta'], 'videos' | 'video_feed' | 'shorts' | 'articles' | 'article_feed' | 'covers' | 'tasks' | 'compare'>, value: number) => {
        setPlatforms((prev) =>
            prev.map((platform) => {
                if (platform.id === platformId) {
                    return {
                        ...platform,
                        meta: {
                            ...platform.meta,
                            [service]: value === 1 ? 0 : 1,
                        },
                    };
                }
                return platform;
            })
        );
        setHasChanges(true);
    };

    const handleDateFormatChange = (platformId: number, value: string) => {
        setPlatforms((prev) =>
            prev.map((platform) => {
                if (platform.id === platformId) {
                    return {
                        ...platform,
                        meta: {
                            ...platform.meta,
                            format_date: value,
                        },
                    };
                }
                return platform;
            })
        );
        setHasChanges(true);
    };

    const handleArticlesPromptChange = (platformId: number, value: string) => {
        setPlatforms((prev) =>
            prev.map((platform) => {
                if (platform.id === platformId) {
                    return {
                        ...platform,
                        meta: {
                            ...platform.meta,
                            articles_prompt: value,
                        },
                    };
                }
                return platform;
            })
        );
        setHasChanges(true);
    };

    const handleSaveChanges = () => {
        platforms.forEach((platform) => {
            router.put(`/platforms/${platform.id}`, {
                name: platform.name,
                meta: platform.meta,
            });
        });
        setHasChanges(false);
    };

    const handleEditPlatform = (platform: Platform) => {
        setCurrentPlatform(platform);
        setFormData({
            name: platform.name,
            meta: { ...platform.meta },
        });
        setShowModal(true);
    };
    
    const handleDeleteClick = (platform: Platform) => {
        setPlatformToDelete(platform);
        setShowDeleteModal(true);
    };
    
    const handleDeleteConfirm = () => {
        if (platformToDelete) {
            router.delete(`/platforms/${platformToDelete.id}`);
            setShowDeleteModal(false);
        }
    };

    const handleNewPlatform = () => {
        setCurrentPlatform(null);
        setFormData({
            name: '',
            meta: {
                display_name: '',
                videos: 0,
                video_feed: 0,
                shorts: 0,
                articles: 0,
                article_feed: 0,
                covers: 0,
                tasks: 0,
                compare: 0,
                articles_prompt: '',
                format_date: 'dd.mm.yyyy',
            },
        });
        setShowModal(true);
    };

    const handleFormChange = (field: string, value: string | number) => {
        if (field.startsWith('meta.')) {
            const metaField = field.split('.')[1];
            setFormData((prev) => ({
                ...prev,
                meta: {
                    ...prev.meta,
                    [metaField]: value,
                },
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [field]: value,
            }));
        }
    };

    const handleSubmitForm = () => {
        if (currentPlatform) {
            // Update
            router.put(`/platforms/${currentPlatform.id}`, formData);
        } else {
            // Create
            router.post('/platforms', formData);
        }
        setShowModal(false);
    };

    const handleViewArticlePrompt = (platform: Platform) => {
        setCurrentPlatform(platform);
        setShowArticlePromptModal(true);
    };

    const columns = [
        { header: t('platforms.name'), accessor: 'name' },
        { header: t('platforms.display_name'), accessor: 'meta.display_name' },
        {
            header: t('platforms.services.videos'),
            cell: ({ row }: { row: Platform }) => (
                <Checkbox
                    checked={row.meta.videos === 1}
                    onChange={() => handleCheckboxChange(row.id, 'videos', row.meta.videos)}
                />
            ),
        },
        {
            header: t('platforms.services.video_feed'),
            cell: ({ row }: { row: Platform }) => (
                <Checkbox
                    checked={row.meta.video_feed === 1}
                    onChange={() => handleCheckboxChange(row.id, 'video_feed', row.meta.video_feed)}
                />
            ),
        },
        {
            header: t('platforms.services.shorts'),
            cell: ({ row }: { row: Platform }) => (
                <Checkbox
                    checked={row.meta.shorts === 1}
                    onChange={() => handleCheckboxChange(row.id, 'shorts', row.meta.shorts)}
                />
            ),
        },
        {
            header: t('platforms.services.articles'),
            cell: ({ row }: { row: Platform }) => (
                <Checkbox
                    checked={row.meta.articles === 1}
                    onChange={() => handleCheckboxChange(row.id, 'articles', row.meta.articles)}
                />
            ),
        },
        {
            header: t('platforms.services.article_feed'),
            cell: ({ row }: { row: Platform }) => (
                <Checkbox
                    checked={row.meta.article_feed === 1}
                    onChange={() => handleCheckboxChange(row.id, 'article_feed', row.meta.article_feed)}
                />
            ),
        },
        {
            header: t('platforms.services.covers'),
            cell: ({ row }: { row: Platform }) => (
                <Checkbox
                    checked={row.meta.covers === 1}
                    onChange={() => handleCheckboxChange(row.id, 'covers', row.meta.covers)}
                />
            ),
        },
        {
            header: t('platforms.services.tasks'),
            cell: ({ row }: { row: Platform }) => (
                <Checkbox
                    checked={row.meta.tasks === 1}
                    onChange={() => handleCheckboxChange(row.id, 'tasks', row.meta.tasks)}
                />
            ),
        },
        {
            header: t('platforms.services.compare'),
            cell: ({ row }: { row: Platform }) => (
                <Checkbox
                    checked={row.meta.compare === 1}
                    onChange={() => handleCheckboxChange(row.id, 'compare', row.meta.compare)}
                />
            ),
        },
        {
            header: t('platforms.actions'),
            cell: ({ row }: { row: Platform }) => (
                <div className="flex justify-start space-x-2">
                    <IconButton 
                        icon="EditIcon" 
                        onClick={() => handleEditPlatform(row)} 
                        ariaLabel={t('platforms.edit')}
                    />
                    <IconButton 
                        icon="TrashIcon" 
                        onClick={() => handleDeleteClick(row)} 
                        ariaLabel={t('common.delete')}
                        className="text-error-500"
                    />
                </div>
            ),
        },
    ];

    return (
        <NewAppLayout>
            <Head title={t('platforms.title')} />

            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                
                {/* Flash message alert */}
                {flash && showFlash && (
                    <div className="mb-4">
                        <Alert
                            variant={flash.type || 'success'}
                            title={t(flash.titleKey || 'alerts.successTitle')}
                            message={t(flash.messageKey || '')}
                            dismissible
                            onClose={() => setShowFlash(false)}
                        />
                    </div>
                )}
            
                <div className="flex justify-between items-center mb-4">
                <h1>{t('platforms.title')}</h1>
                <div className="page-actions">
                    {hasChanges && (
                        <Button onClick={handleSaveChanges} className="me-2">
                            {t('platforms.save_changes')}
                        </Button>
                    )}
                    <Button onClick={handleNewPlatform}>
                        {t('platforms.add_new')}
                    </Button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg ">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead>
                            <tr>
                                {columns.map((column: any, index: number) => (
                                    <th key={index} className="px-2 py-2 text-xs text-right font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        {column.header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {platforms.map((row: Platform) => (
                                <tr key={row.id}>
                                    {columns.map((column: any, index: number) => (
                                        <td key={index} className="px-2 py-2 whitespace-nowrap text-sm text-right text-gray-500 dark:text-gray-400 ">
                                            {column.cell ? column.cell({ row }) : 
                                             column.accessor?.includes('.') ? 
                                                column.accessor.split('.').reduce((obj: any, key: string) => obj?.[key], row) : 
                                                row[column.accessor as keyof Platform]}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit/Create Platform Modal */}
            {showModal && (
                <div className="fixed inset-0 overflow-y-auto z-999">
                    <div className="flex items-center justify-center min-h-screen px-4">
                        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity " onClick={() => setShowModal(false)}></div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6 z-1000">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-medium">{currentPlatform ? t('platforms.edit_platform') : t('platforms.add_platform')}</h3>
                                <button type="button" className="text-gray-400 hover:text-gray-500" onClick={() => setShowModal(false)}>
                                    <span className="sr-only">Close</span>
                                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                <div className="form-group mb-4">
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">{t('platforms.name')}</label>
                    <Input 
                        type="text" 
                        value={formData.name} 
                        onChange={(e) => handleFormChange('name', e.target.value)} 
                    />
                </div>
                
                <div className="form-group mb-4">
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">{t('platforms.display_name')}</label>
                    <Input 
                        type="text" 
                        value={formData.meta?.display_name} 
                        onChange={(e) => handleFormChange('meta.display_name', e.target.value)} 
                    />
                </div>

                <div className="form-group mb-4">
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">{t('platforms.articles_prompt')}</label>
                    <textarea 
                        className="w-full h-32 p-3 rounded-lg border border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 text-sm dark:bg-gray-900 dark:border-gray-700 dark:text-white/90"
                        value={formData.meta?.articles_prompt || ''}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('meta.articles_prompt', e.target.value)}
                    ></textarea>
                </div>

                <div className="form-group mb-4">
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">{t('platforms.format_date')}</label>
                    <select
                        className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white/90"
                        value={formData.meta?.format_date || ''}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('meta.format_date', e.target.value)}
                    >
                        {dateFormatOptions.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                </div>

                <h5 className="mt-5 mb-3 font-medium text-gray-700 dark:text-gray-300">{t('platforms.services.title')}</h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                    <div className="mb-2">
                        <Checkbox 
                            checked={formData.meta?.videos === 1}
                            onChange={(checked) => handleFormChange('meta.videos', checked ? 1 : 0)}
                            label={t('platforms.services.videos')}
                            id="service-videos"
                        />
                    </div>

                    <div className="mb-2">
                        <Checkbox 
                            checked={formData.meta?.video_feed === 1}
                            onChange={(checked) => handleFormChange('meta.video_feed', checked ? 1 : 0)}
                            label={t('platforms.services.video_feed')}
                            id="service-video-feed"
                        />
                    </div>

                    <div className="mb-2">
                        <Checkbox 
                            checked={formData.meta?.shorts === 1}
                            onChange={(checked) => handleFormChange('meta.shorts', checked ? 1 : 0)}
                            label={t('platforms.services.shorts')}
                            id="service-shorts"
                        />
                    </div>

                    <div className="mb-2">
                        <Checkbox 
                            checked={formData.meta?.articles === 1}
                            onChange={(checked) => handleFormChange('meta.articles', checked ? 1 : 0)}
                            label={t('platforms.services.articles')}
                            id="service-articles"
                        />
                    </div>

                    <div className="mb-2">
                        <Checkbox 
                            checked={formData.meta?.article_feed === 1}
                            onChange={(checked) => handleFormChange('meta.article_feed', checked ? 1 : 0)}
                            label={t('platforms.services.article_feed')}
                            id="service-article-feed"
                        />
                    </div>

                    <div className="mb-2">
                        <Checkbox 
                            checked={formData.meta?.covers === 1}
                            onChange={(checked) => handleFormChange('meta.covers', checked ? 1 : 0)}
                            label={t('platforms.services.covers')}
                            id="service-covers"
                        />
                    </div>

                    <div className="mb-2">
                        <Checkbox 
                            checked={formData.meta?.tasks === 1}
                            onChange={(checked) => handleFormChange('meta.tasks', checked ? 1 : 0)}
                            label={t('platforms.services.tasks')}
                            id="service-tasks"
                        />
                    </div>

                    <div className="mb-2">
                        <Checkbox 
                            checked={formData.meta?.compare === 1}
                            onChange={(checked) => handleFormChange('meta.compare', checked ? 1 : 0)}
                            label={t('platforms.services.compare')}
                            id="service-compare"
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <Button onClick={() => setShowModal(false)}>
                        {t('common.cancel')}
                    </Button>
                    <Button onClick={handleSubmitForm}>
                        {currentPlatform ? t('common.save') : t('common.create')}
                    </Button>
                </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Articles Prompt Modal */}
            {showArticlePromptModal && (
                <div className="fixed inset-0 z-999 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4">
                        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity" onClick={() => setShowArticlePromptModal(false)}></div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full p-6 z-10">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-medium">{t('platforms.articles_prompt')}</h3>
                                <button type="button" className="text-gray-400 hover:text-gray-500" onClick={() => setShowArticlePromptModal(false)}>
                                    <span className="sr-only">Close</span>
                                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            
                            <textarea 
                                className="w-full h-64 p-3 border border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-700 dark:text-gray-100" 
                                value={currentPlatform?.meta.articles_prompt || ''} 
                                onChange={(e) => currentPlatform && handleArticlesPromptChange(currentPlatform.id, e.target.value)}
                            ></textarea>
                            
                            <div className="mt-6 flex justify-end">
                                <Button onClick={() => setShowArticlePromptModal(false)}>
                                    {t('common.close')}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-999 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4">
                        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity" onClick={() => setShowDeleteModal(false)}></div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-xl transform transition-all max-w-md w-full p-6 z-1000">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-medium">{t('common.delete')}</h3>
                                <button type="button" className="text-gray-400 hover:text-gray-500" onClick={() => setShowDeleteModal(false)}>
                                    <span className="sr-only">Close</span>
                                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            
                            <div className="mt-2 mb-6">
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {t('platforms.delete_confirmation', { name: platformToDelete?.name })} 
                                </p>
                            </div>
                            
                            <div className="mt-6 flex justify-end space-x-3">
                                <Button onClick={() => setShowDeleteModal(false)}>
                                    {t('common.cancel')}
                                </Button>
                                <Button onClick={handleDeleteConfirm}>
                                    {t('common.delete')}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            </div>
        </NewAppLayout>
    );
}
