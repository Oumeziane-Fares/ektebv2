import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/ui/common/Button';
import Pagination from '../../components/ui/common/Pagination';
import IconButton from '../../components/ui/common/IconButton';
import ConfirmModal from '../../components/ui/common/ConfirmModal';
import NewAppLayout from '@/layouts/NewAppLayout';

type Task = {
  id: number;
  status: number;
  status_key: string;
  title: string;
  platform_name: string;
  user_name: string;
  employee_names: string[];
  created_at: string;
};

interface TasksIndexProps {
  tasks: {
    data: Task[];
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

const TasksIndex: React.FC<TasksIndexProps> = ({ tasks }) => {
  const { t } = useTranslation();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);
  
  // Forms for pagination and delete
  const { get } = useForm();
  const { delete: destroy, processing } = useForm();
  
  // Handle pagination
  const handlePageChange = (page: number) => {
    get(route('tasks.index', { page }));
  };
  
  // Handle delete
  const confirmDelete = (id: number) => {
    setTaskToDelete(id);
    setIsDeleteModalOpen(true);
  };
  
  const handleDelete = () => {
    if (taskToDelete) {
      destroy(route('tasks.destroy', taskToDelete), {
        preserveScroll: true,
        onSuccess: () => {
          setIsDeleteModalOpen(false);
          setTaskToDelete(null);
        },
      });
    }
  };
  
  // Get status class based on status
  const getStatusClass = (status: number) => {
    switch (status) {
      case 0: // Draft
        return 'bg-gray-100 text-gray-800';
      case 1: // Processing
        return 'bg-blue-100 text-blue-800';
      case 2: // QA
        return 'bg-yellow-100 text-yellow-800';
      case 3: // Delivered
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  return (
    <>
      <Head title={t('tasks.tasks')} />
    <NewAppLayout>
      
      <div className="container mx-auto p-6 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold mb-4">{t('tasks.tasks')}</h1>
          
          <Link href={route('tasks.create')}>
            <Button variant="primary">{t('tasks.create_task')}</Button>
          </Link>
        </div>
        
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    {t('tasks.id')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    {t('tasks.status')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    {t('tasks.title')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    {t('tasks.platform')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    {t('tasks.user')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    {t('tasks.employees')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    {t('tasks.created_at')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    {t('common.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-900 dark:divide-gray-700">
                {tasks.data.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                      {t('tasks.no_tasks')}
                    </td>
                  </tr>
                ) : (
                  tasks.data.map((task) => (
                    <tr key={task.id}>
                      <td className="px-6 py-4 text-center whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {task.id}
                      </td>
                       <td className="px-6 py-4 text-center whitespace-nowrap text-sm">
                         <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(task.status)}`}>
                           {t(`tasks.statusTypes.${task.status_key}`)}
                         </span>
                       </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-900 dark:text-white max-w-xs truncate">
                        {task.title}
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-900 dark:text-white">
                        {task.platform_name || '-'}
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-900 dark:text-white">
                        {task.user_name || '-'}
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-900 dark:text-white">
                        {task.employee_names && task.employee_names.length > 0 
                          ? task.employee_names.join(', ') 
                          : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 dark:text-white">
                        {task.created_at}
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap text-sm font-medium flex justify-center">
                        <div className="flex space-x-2">
                          <IconButton
                            icon="EyeIcon"
                            onClick={() => window.location.href = route('tasks.show', task.id)}
                            className="bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800"
                          />
                          <IconButton
                            icon="TrashIcon"
                            onClick={() => confirmDelete(task.id)}
                            className="bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800"
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {tasks.last_page > 1 && (
            <div className="px-6 py-4">
              <Pagination
                total={tasks.total}
                perPage={tasks.per_page}
                current_page={tasks.current_page}
                last_page={tasks.last_page}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDelete}
          title={t('tasks.deleteConfirmation')}
          message={t('tasks.deleteConfirmationMessage')}
          isLoading={processing}
        />
        </NewAppLayout>
    </>
  );
};

export default TasksIndex;
