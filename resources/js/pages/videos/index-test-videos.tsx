import { Head, router } from '@inertiajs/react';
import NewAppLayout from '@/layouts/NewAppLayout';
import { useTranslation } from 'react-i18next';
import CheckBox from '@/components/ui/common/CheckBox';
import Pagination from '@/components/ui/common/Pagination';
import ProjectStatusBadge from '@/components/videos/ProjectStatusBadge';
import useVideosIndex, { type Props } from '@/hooks/videos/useVideosIndex';
import SelectInput, { SelectOption } from '@/components/ui/common/SelectInput';
import { IconButton } from '@/components/ui/common';
import Button from '@/components/ui/common/Button';

// Interfaces moved to useVideosIndex.ts hook

const VideosIndex = (props: Props) => {
  const { t } = useTranslation();
  const { 
    projects, 
    pagination, 
    selectedProjects, 
    selectAll, 
    selectedplatform, 
    selectedUser, 
    selectedStatus, 
    handleSelectAll, 
    handleSelectProject, 
    handleplatformFilterChange, 
    handleUserFilterChange, 
    handleStatusFilterChange, 
    deleteSelectedProjects, 
    bulkMontage, 
    formatDate, 
    loadPage 
  } = useVideosIndex(props); 

  // Status options
  const statusOptions: SelectOption[] = [
    { value: '', label: t('index.statusFilter.all') },
    { value: '1', label: t('index.statusLabels.downloading') },
    { value: '2', label: t('index.statusLabels.cutting') },
    { value: '3', label: t('index.statusLabels.analyzing') },
    { value: '4', label: t('index.statusLabels.readyForReview') },
  ];

  // Convert users to options
  const userOptions: SelectOption[] = [
    { value: '', label: t('index.userFilter.all') },
    ...(props.users?.map(user => ({ value: user.id.toString(), label: user.name })) || [])
  ];

  // Convert platforms to options
  const platformOptions: SelectOption[] = [
    { value: '', label: t('index.platformFilter.all') },
    ...(props.platforms?.map(platform => ({ value: platform.id.toString(), label: platform.name })) || [])
  ];

  return (
    <NewAppLayout>
      <Head title={t('navigation.index')} />
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        {/* Actions and Filters bar */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          {/* Filters */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-6 gap-4 w-full ">
            <div className="flex items-end gap-2 col-span-3 flex-wrap">
              <SelectInput
                value={selectedUser}
                onChange={handleUserFilterChange}
                options={userOptions}
                placeholder={t('index.userFilter.placeholder')}
              />
              <SelectInput
                value={selectedplatform}
                onChange={handleplatformFilterChange}
                options={platformOptions}
                placeholder={t('index.platformFilter.placeholder')}
              />
              <SelectInput
                value={selectedStatus}
                onChange={handleStatusFilterChange}
                options={statusOptions}
                placeholder={t('index.statusFilter.placeholder')}
              />
              <Button
                variant="outline"
                onClick={() => router.get('/videos/index-test-vidoes')}
              >
                {t('common.clearFilter')}
              </Button>
            </div>

            <div className="flex justify-end items-end gap-2 col-span-3 flex-wrap">

              <Button
                variant="red"
                onClick={deleteSelectedProjects}
                disabled={selectedProjects.length === 0}
              >
                {t('common.delete') + (selectedProjects.length > 0 ? ` (${selectedProjects.length})` : '')}
              </Button>

              <Button
                variant="primary"
                onClick={bulkMontage}
                disabled={selectedProjects.length === 0}
              >
                {t('videos.bulkMontage') + (selectedProjects.length > 0 ? ` (${selectedProjects.length})` : '')}
              </Button>


              <Button 
                  onClick={() => router.get(`/videos/index`)}
                  variant="secondary"
                >
                  {t('videos.normalVideos')}
              </Button>



              </div>

          </div>
        </div>
        {/* End Actions and Filters bar */}
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">

            <table className="min-w-full  dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th scope="col" className="p-3 text-center">
                    <div className="flex items-center">
                      <CheckBox
                        checked={selectAll}
                        onChange={handleSelectAll}
                      />
                    </div>
                  </th>
                  <th scope="col" className="p-3 text-center  font-medium dark:text-gray-400 uppercase tracking-wider text-bold text-brand-500">
                    {t('index.image')}
                  </th>
                  <th scope="col" className="p-3 text-center  font-medium dark:text-gray-400 uppercase tracking-wider text-bold text-brand-500">
                    {t('index.videoTitle')}
                  </th>
                  <th scope="col" className="p-3 text-center  font-medium dark:text-gray-400 uppercase tracking-wider text-bold text-brand-500">
                    {t('index.platform')}
                  </th>
                  <th scope="col" className="p-3 text-center  font-medium dark:text-gray-400 uppercase tracking-wider text-bold text-brand-500">
                    {t('index.user')}
                  </th>
                  <th scope="col" className="p-3 text-center  font-medium dark:text-gray-400 uppercase tracking-wider text-bold text-brand-500">
                    {t('index.creationDate')}
                  </th>
                  <th scope="col" className="p-3 text-center  font-medium dark:text-gray-400 uppercase tracking-wider text-bold text-brand-500">
                    {t('index.status')}
                  </th>
                  <th scope="col" className="p-3 text-center  font-medium dark:text-gray-400 uppercase tracking-wider text-bold text-brand-500">
                    {t('common.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {projects.length > 0 ? (
                  projects.map((project) => (
                    <tr key={project.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="p-3 whitespace-nowrap text-center">
                        <div className="flex items-center">
                          <CheckBox
                            checked={selectedProjects.includes(project.id)}
                            onChange={() => handleSelectProject(project.id)}
                          />
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap text-center justify-center flex items-center h-full">
                        <div className="h-18 w-36 rounded overflow-hidden">
                          {project.meta?.covers?.selected ? (
                            <img
                              src={project.meta.covers.selected}
                              alt={project.meta.title || t('index.untitled')}
                              className=" h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                              <span className="text-s text-gray-500 dark:text-gray-400">{t('index.noImage')}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap text-center">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {(() => {
                            const title = project.meta?.title || t('index.untitled');
                            return title.length > 30 ? title.slice(0, 30) + '...' : title;
                          })()}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap text-center">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {project.platform_name}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap text-center">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {project.user_name}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap text-center">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {formatDate(project.created_at)}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap text-center">
                        <ProjectStatusBadge status={project.status} />
                      </td>
                      <td className="p-3 whitespace-nowrap text-center justify-center">
                        <div className="flex items-center justify-center space-x-2">
                          <IconButton 
                            icon="EyeIcon" 
                            size={18} 
                            onClick={() => router.get(`/videos/results/${project.id}`)}
                            ariaLabel={t('common.view')}
                          />
                          <IconButton 
                            icon="FolderIcon" 
                            size={18} 
                            onClick={() => console.log('Open project folder', project.id)}
                            ariaLabel={t('common.openFolder')}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="p-3 text-center text-sm text-gray-500 dark:text-gray-400">
                      {t('index.noProjects')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        {pagination.last_page > 1 && (
          <div className="mt-4">
            <Pagination 
              key={`pagination-${pagination.current_page}-${pagination.last_page}`}
              pagination={pagination} 
              baseUrl="/videos/index-test-vidoes" 
              onlyProps={['projects', 'pagination']} 
              onPageChange={(page) => {
                // Use the loadPage function from the hook
                loadPage(page);
              }}
            />
          </div>
        )}
      </div>
    </NewAppLayout>
  );
};

export default VideosIndex;