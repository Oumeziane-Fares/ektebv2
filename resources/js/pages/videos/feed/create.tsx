import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { router } from '@inertiajs/react';
import NewAppLayout from '@/layouts/NewAppLayout';
import Button from '@/components/ui/common/Button';

export default function CreateVideoFeed() {
    const { t } = useTranslation();
    const [links, setLinks] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    // Count number of non-empty lines
    const linkCount = links
        .split('\n')
        .filter(link => link.trim() !== '')
        .length;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Basic validation
        if (linkCount === 0) {
            setErrors([t('feed.pasteAtLeastOne')]);
            return;
        }

        setLoading(true);
        setErrors([]);
        
        // Send to backend
        router.post('/videos/feed/store', {
            links: links
        }, {
            onSuccess: () => {
                setLoading(false);
                setLinks('');
                // Show success message
                alert(t('feed.videosQueued'));
            },
            onError: (errors) => {
                setLoading(false);
                setErrors(
                    Object.values(errors).map(error => error.toString())
                );
            }
        });
    };

    return (
            <NewAppLayout>
            <Head title={t('feed.createTitle')} />
            
            <div className="container mx-auto py-6 px-4">
                <h1 className="text-2xl font-semibold mb-6">{t('feed.createTitle')}</h1>
                
                {errors.length > 0 && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        <ul className="list-disc pl-5">
                            {errors.map((error, index) => (
                                <li key={index}>{error}</li>
                            ))}
                        </ul>
                    </div>
                )}
                
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="links" className="block mb-2 font-medium">
                            {t('feed.pasteLinks')} 
                            <span className="text-gray-500 ml-2">({t('feed.onePerLine')})</span>
                        </label>
                        <textarea
                            id="links"
                            rows={10}
                            className="w-full border-gray-300 text-left rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                            value={links}
                            onChange={(e) => setLinks(e.target.value)}
                            placeholder={t('feed.pastePlaceholder')}
                            disabled={loading}
                        ></textarea>
                        
                        <div className="mt-2 text-sm text-gray-500">
                            {t('feed.linkCount')}: <span className="font-medium">{linkCount}</span>
                        </div>
                    </div>
                    
                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={loading}
                        >
                            {loading ? t('feed.processing') : t('feed.startProcessing')}
                        </Button>
                    </div>
                </form>
            </div>
        </NewAppLayout>
    );
}
