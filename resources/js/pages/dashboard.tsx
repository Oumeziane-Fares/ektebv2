import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';

export default function Dashboard() {
    const { t } = useTranslation();

    return (
        <NewAppLayout>
            <Head title={t('dashboard.title')} />

        </NewAppLayout>
    );
}
