import React from 'react';
import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/table'; // Assuming Card components are in table, adjust if needed
import { Download, Film, FileText, ImageIcon, Music, Scissors } from 'lucide-react';

// Define the structure of the props, assuming 'project' is passed, not 'video'
// to align with the controller's `compact('project')`
interface ShareProps {
    project: {
        id: number;
        title: string;
        translated_srt?: string;
        meta: {
            pr_file?: string;
            ps_file?: string;
            final_video?: string;
            tiktok_video?: string;
            final_covers?: Record<string, string>;
        };
    };
}

// A reusable component for a downloadable asset
const AssetCard = ({ title, fileUrl, icon: Icon, children }: { title: string; fileUrl?: string; icon: React.ElementType; children?: React.ReactNode }) => {
    const { t } = useTranslation();
    const fileName = fileUrl ? fileUrl.split('/').pop() : '';

    if (!fileUrl) {
        return (
            <Card className="flex flex-col justify-between">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{title}</CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-muted-foreground italic">{t('share.notAvailable')}</div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-center items-center">
                {children}
            </CardContent>
            <div className="p-4 pt-0">
                <Button asChild className="w-full">
                    <a href={fileUrl} download={fileName}>
                        <Download className="mr-2 h-4 w-4" /> {t('share.download')}
                    </a>
                </Button>
            </div>
        </Card>
    );
};


export default function Share({ project }: ShareProps) {
    const { t } = useTranslation();

    const coverImages = React.useMemo(() => {
        if (!project.meta.final_covers) return [];
        return Object.entries(project.meta.final_covers)
            .filter(([key]) => key !== 'selected')
            .map(([key, url]) => ({ id: key, url }));
    }, [project.meta.final_covers]);

    return (
        <>
            <Head title={`${t('share.sharedProject')} - ${project.title}`} />

            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                {/* Header */}
                <header className="bg-white dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700/50 shadow-sm sticky top-0 z-10 backdrop-blur-md">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between h-16">
                            <div className="flex items-center space-x-4">
                                <img src="/images/logo/ekteb-icon-dark.svg" alt="Ekteb Logo" className="h-8 w-auto" />
                                <span className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                                    {t('share.assetPortal')}
                                </span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
                    <div className="max-w-5xl mx-auto">
                        {/* Project Title */}
                        <div className="mb-10 text-center">
                            <p className="text-base text-indigo-600 dark:text-indigo-400 font-semibold tracking-wide uppercase">{t('share.projectAssets')}</p>
                            <h1 className="mt-2 text-4xl font-extrabold text-gray-900 dark:text-white sm:text-5xl">
                                {project.title}
                            </h1>
                        </div>

                        {/* Videos Section */}
                        <section className="mb-12">
                            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-200">{t('share.videos')}</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <AssetCard title={t('share.finalVideo')} fileUrl={project.meta.final_video} icon={Film}>
                                    {project.meta.final_video && (
                                        <video controls className="w-full rounded-md max-h-64" src={project.meta.final_video}>
                                            {t('share.browserNotSupported')}
                                        </video>
                                    )}
                                </AssetCard>
                                <AssetCard title={t('share.tiktokVideo')} fileUrl={project.meta.tiktok_video} icon={Music}>
                                     {project.meta.tiktok_video && (
                                        <video controls className="w-full rounded-md max-h-64" src={project.meta.tiktok_video}>
                                            {t('share.browserNotSupported')}
                                        </video>
                                    )}
                                </AssetCard>
                            </div>
                        </section>

                        {/* Project Files Section */}
                        <section className="mb-12">
                            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-200">{t('share.projectFiles')}</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <AssetCard title={t('share.prFile')} fileUrl={project.meta.pr_file} icon={Scissors} />
                                <AssetCard title={t('share.psFile')} fileUrl={project.meta.ps_file} icon={ImageIcon} />
                                <AssetCard title={t('share.subtitleFile')} fileUrl={project.translated_srt} icon={FileText} />
                            </div>
                        </section>

                        {/* Cover Images Section */}
                        {coverImages.length > 0 && (
                            <section>
                                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-200">{t('share.coverImages')}</h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                    {coverImages.map(cover => (
                                        <div key={cover.id} className="group relative">
                                            <div className="aspect-w-16 aspect-h-9 w-full overflow-hidden rounded-lg bg-gray-200">
                                                <img src={cover.url} alt={`Cover ${cover.id}`} className="w-full h-full object-cover object-center" />
                                            </div>
                                            <div className="mt-2">
                                                <Button asChild className="w-full">
                                                    <a href={cover.url} download={`cover_${cover.id}.jpg`}>
                                                        <Download className="mr-2 h-4 w-4" /> {t('share.download')}
                                                    </a>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </main>

                {/* Footer */}
                <footer className="bg-white dark:bg-gray-800/50 mt-auto border-t border-gray-200 dark:border-gray-700/50">
                    <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8 text-center text-gray-500 dark:text-gray-400">
                        &copy; {new Date().getFullYear()} Ekteb2. All rights reserved.
                    </div>
                </footer>
            </div>
        </>
    );
}