import { Head, Link, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useEffect, useState } from 'react';
import Input from '@/components/ui/common/Input';
import Button from '@/components/ui/common/Button';
import { RefreshIcon } from '@/components/icons';
import { router } from '@inertiajs/react';

type Article = {
    id: number;
    platform_name: string;
    meta: {
        title?: string;
        title_translated?: string;
        summary?: string;
        article?: string;
        article_translated?: string;
        image?: string;
        author?: string;
        website?: string;
        source?: string;
        date?: string;
    };
};

type Props = {
    article: Article;
};

export default function ArticleResults({ article }: Props) {
    const { t } = useTranslation();
    const [isArabic, setIsArabic] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        id: article.id,
        title_translated: article.meta.title_translated || '',
        article: article.meta.article || '',
        article_translated: article.meta.article_translated || '',
        summary: article.meta.summary || '',
    });

    useEffect(() => {
        // Check if the translated content is in Arabic
        if (article.meta.article_translated) {
            // Simple check for Arabic characters
            const arabicPattern = /[\u0600-\u06FF]/;
            setIsArabic(arabicPattern.test(article.meta.article_translated));
        }
    }, [article.meta.article_translated]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('articles.update', article.id));
    };

    return (
        <NewAppLayout>
            <Head title={article.meta.title || t('articles.article_details')} />

            <div className="container mx-auto p-4">
                {/* Article Header Section */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
                    <div className="flex flex-wrap gap-4 mb-4 justify-between">
                    <h1 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
                        {article.meta.title_translated || article.meta.title || t('articles.untitled')}
                    </h1>

                    <Button variant="primary" onClick={() => router.visit(route('articles.index'))}>
                        {t('articles.index')}
                    </Button>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 mb-4">
                        {/* Platform */}
                        <div className="flex items-center">
                            <span className="font-medium text-gray-600 dark:text-gray-300 mr-2">{t('articles.platform')}:</span>
                            <span className="text-gray-800 dark:text-gray-200">{article.platform_name}</span>
                        </div>
                        
                        {/* Author (if available) */}
                        {article.meta.author && (
                            <div className="flex items-center">
                                <span className="font-medium text-gray-600 dark:text-gray-300 mr-2">{t('articles.author')}:</span>
                                <span className="text-gray-800 dark:text-gray-200">{article.meta.author}</span>
                            </div>
                        )}
                        
                        {/* Website (if available) */}
                        {article.meta.website && (
                            <div className="flex items-center">
                                <span className="font-medium text-gray-600 dark:text-gray-300 mr-2">{t('articles.website')}:</span>
                                <span className="text-gray-800 dark:text-gray-200">{article.meta.website}</span>
                            </div>
                        )}
                        
                        {/* Source (if available) */}
                        {article.meta.source && (
                            <div className="flex items-center">
                                <span className="font-medium text-gray-600 dark:text-gray-300 mr-2">{t('articles.source')}:</span>
                                <span className="text-gray-800 dark:text-gray-200">{article.meta.source}</span>
                            </div>
                        )}
                        
                        {/* Date */}
                        {article.meta.date && (
                            <div className="flex items-center">
                                <span className="font-medium text-gray-600 dark:text-gray-300 mr-2">{t('articles.date')}:</span>
                                <span className="text-gray-800 dark:text-gray-200">{article.meta.date}</span>
                            </div>
                        )}
                    </div>
                    
                    {/* Article Image */}
                    {article.meta.image && (
                        <div className="mt-4 mb-6">
                            <img 
                                src={article.meta.image} 
                                alt={article.meta.title || t('articles.article_image')} 
                                className="w-full max-h-96 object-cover rounded-lg"
                            />
                        </div>
                    )}
                </div>
                
                <form onSubmit={handleSubmit}>
                    {/* Article Content Section - Two columns */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        {/* Original Article */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                            <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
                                {t('articles.original_content')}
                            </h2>
                            <textarea
                                value={data.article}
                                onChange={(e) => setData('article', e.target.value)}
                                className="w-full h-96 p-3 rounded-lg border border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 text-sm dark:bg-gray-900 dark:border-gray-700 dark:text-white/90"
                                dir="auto"
                            />
                        </div>
                        
                        {/* Translated Article */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                            <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
                                {t('articles.translated_content')}
                            </h2>
                            <textarea
                                value={data.article_translated}
                                onChange={(e) => setData('article_translated', e.target.value)}
                                className="w-full h-96 p-3 rounded-lg border border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 text-sm dark:bg-gray-900 dark:border-gray-700 dark:text-white/90"
                                dir={isArabic ? "rtl" : "ltr"}
                            />
                        </div>
                    </div>
                    
                    {/* Additional Fields */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
                        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
                            {t('articles.translation_metadata')}
                        </h2>
                        
                        <div className="mb-4">
                            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('articles.translated_title')}
                            </label>
                            <Input
                                type="text"
                                value={data.title_translated}
                                onChange={(e) => setData('title_translated', e.target.value)}
                                className="w-full"
                                dir={isArabic ? "rtl" : "ltr"}
                            />
                        </div>
                        
                        <div className="mb-4">
                            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('articles.summary')}
                            </label>
                            <textarea
                                value={data.summary}
                                onChange={(e) => setData('summary', e.target.value)}
                                className="w-full h-32 p-3 rounded-lg border border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 text-sm dark:bg-gray-900 dark:border-gray-700 dark:text-white/90"
                                dir={isArabic ? "rtl" : "ltr"}
                            />
                        </div>
                        
                        <div className="flex justify-end">
                            <Button
                                type="submit"
                                disabled={processing}
                                variant="primary"
                            >
                                {t('common.saveAllChanges')}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </NewAppLayout>
    );
}