import React, { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useTranslation } from 'react-i18next';
import Pagination from '@/components/ui/common/Pagination';
import SelectInput, { SelectOption } from '@/components/ui/common/SelectInput';
import { IconButton } from '@/components/ui/common';
import { EyeIcon, MicrosoftWordIcon } from '@/components/icons';

interface Article {
  id: number;
  meta: {
    image?: string;
    title?: string;
  };
  platform_name: string;
  user_name: string;
  created_at: string;
  status: number;
}

interface PaginationData {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

interface Platform {
  id: number;
  name: string;
}

interface Filters {
  platform_id: number | null;
  status: number | null;
}

interface Props {
  articles: Article[];
  pagination: PaginationData;
  platforms?: Platform[];
  filters?: Filters;
}

const ArticlesIndex = (props: Props) => {
  const { t } = useTranslation();
  const [selectedPlatform, setSelectedPlatform] = useState<string>(
    props.filters?.platform_id ? props.filters.platform_id.toString() : ''
  );
  const [selectedStatus, setSelectedStatus] = useState<string>(
    props.filters?.status ? props.filters.status.toString() : ''
  );
  const autoRefreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Format date to display only date part (without time)
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  // Load a specific page
  const loadPage = (page: number) => {
    router.get(route('articles.index'), {
      page,
      platform_id: selectedPlatform || undefined,
      status: selectedStatus || undefined,
    }, {
      preserveState: true,
      preserveScroll: true,
      only: ['articles', 'pagination'],
    });
  };
  
  // Refresh table data function
  const refreshTableData = () =>  {
    router.visit(window.location.pathname + window.location.search, {
      only: ['articles', 'pagination'],
      preserveState: true,
      preserveScroll: true,
    });
  };
  
  // Set up auto refresh interval
  useEffect(() => {
    // Set up the interval for auto-refresh every 10 seconds
    autoRefreshIntervalRef.current = setInterval(() => {
      refreshTableData();
    }, 10000); // 10 seconds
    
    // Cleanup function to clear interval when component unmounts
    return () => {
      if (autoRefreshIntervalRef.current) {
        clearInterval(autoRefreshIntervalRef.current);
        autoRefreshIntervalRef.current = null;
      }
    };
  }, []);

  // Apply filters
  const applyFilters = () => {
    router.get(route('articles.index'), {
      platform_id: selectedPlatform || undefined,
      status: selectedStatus || undefined,
    }, {
      preserveState: true,
    });
  };

  // Platform filter change handler
  const handlePlatformFilterChange = (value: string) => {
    setSelectedPlatform(value);
  };

  // Status filter change handler
  const handleStatusFilterChange = (value: string) => {
    setSelectedStatus(value);
  };

  // Status options
  const statusOptions: SelectOption[] = [
    { value: '', label: t('index.statusFilter.all') },
    { value: '0', label: t('articles.statusTypes.pending') },
    { value: '1', label: t('articles.statusTypes.processing') },
    { value: '2', label: t('articles.statusTypes.completed') },
    { value: '10', label: t('articles.statusTypes.failed') },
  ];

  // Convert platforms to options
  const platformOptions: SelectOption[] = [
    { value: '', label: t('index.platformFilter.all') },
    ...(props.platforms?.map(platform => ({ 
      value: platform.id.toString(), 
      label: platform.name 
    })) || [])
  ];

  // Get status badge based on status code
  const getStatusBadge = (status: number) => {
    switch (status) {
      case 0:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
            {t('articles.statusTypes.pending')}
          </span>
        );
      case 1:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            {t('articles.statusTypes.processing')}
          </span>
        );
      case 2:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            {t('articles.statusTypes.completed')}
          </span>
        );
      case 10:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
            {t('articles.statusTypes.failed')}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
            {t('articles.statusTypes.unknown')}
          </span>
        );
    }
  };

  return (
    <NewAppLayout>
      <Head title={t('articles.index')} />
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        {/* Filters */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          <div>
            <SelectInput
              value={selectedPlatform}
              onChange={handlePlatformFilterChange}
              options={platformOptions}
              placeholder={t('index.platformFilter.placeholder')}
            />
          </div>
          <div>
            <SelectInput
              value={selectedStatus}
              onChange={handleStatusFilterChange}
              options={statusOptions}
              placeholder={t('index.statusFilter.placeholder')}
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={applyFilters}
              className="px-4 py-2 bg-brand-500 text-white font-medium rounded-lg hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              {t('common.filter')}
            </button>
          </div>
        </div>
        
        {/* Articles Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('articles.id')}
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('articles.image')}
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('articles.title')}
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('articles.status')}
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('articles.date')}
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('articles.platform')}
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('articles.user')}
                </th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {props.articles && props.articles.length > 0 ? (
                props.articles.map((article) => (
                  <tr key={article.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {article.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-12 w-20 rounded overflow-hidden">
                        {article.meta?.image ? (
                          <img
                            src={article.meta.image}
                            alt={article.meta.title || t('articles.untitled')}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                            <span className="text-xs text-gray-500 dark:text-gray-400">{t('articles.noImage')}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {(() => {
                          const title = article.meta?.title || t('articles.untitled');
                          return title.length > 30 ? title.slice(0, 30) + '...' : title;
                        })()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(article.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(article.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {article.platform_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {article.user_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-2">
                        <IconButton 
                          icon="EyeIcon"
                          size={18} 
                          onClick={() => router.get(route('articles.results', article.id))}
                          ariaLabel={t('common.view')}
                        />
                        <IconButton 
                          icon="MicrosoftWordIcon"
                          size={18} 
                          onClick={() => console.log('Export to Word', article.id)}
                          ariaLabel={t('articles.exportToWord')}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                    {t('articles.noArticles')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {props.pagination && props.pagination.last_page > 1 && (
          <div className="mt-4">
            <Pagination 
              key={`pagination-${props.pagination.current_page}-${props.pagination.last_page}`}
              pagination={props.pagination} 
              baseUrl="/articles/index" 
              onlyProps={['articles', 'pagination']} 
              onPageChange={loadPage}
            />
          </div>
        )}
      </div>
    </NewAppLayout>
  );
};

export default ArticlesIndex;