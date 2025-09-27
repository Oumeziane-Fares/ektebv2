import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import PaginationWithIcon from "../../components/tables/PaginationWithIcon";
import LinkButton from "../../components/ui/button/LinkButton";
import { PlusIcon } from "../../components/icons";
import Notification from "../../components/ui/notification/Notification";
import { useUsersList } from '../../hooks/use-users-form';

interface PageProps {
  users: any[];
  pagination: {
    current_page: number;
    total_pages: number;
  };
  message?: {
    type: 'success' | 'error';
    text?: string;
    key?: string;
  };
}

export default function UsersIndex({ users, pagination, message }: PageProps) {
  const { t } = useTranslation();
  
  // Use the users list hook
  const { 
    notification, 
    setNotification, 
    handlePageChange, 
    handleRowClick 
  } = useUsersList(users, pagination, message);


  return (
    <NewAppLayout>
      <Head title={t('users.title')} />
      
      <div className="space-y-6">
        {notification.isVisible && (
          <Notification
            type={notification.type}
            message={notification.message}
            isVisible={notification.isVisible}
            onClose={() => setNotification(prev => ({ ...prev, isVisible: false }))}
          />
        )}
        
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('users.title')}
          </h1>
          <LinkButton
            href="/users/create"
            variant="primary"
            startIcon={<PlusIcon className="size-5" />}
          >
            {t('users.addNew')}
          </LinkButton>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6">
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
              <Table>
                {/* Table Header */}
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    <TableCell
                      isHeader
                      className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                    >
                      {t('users.id')}
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                    >
                      {t('users.name')}
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                    >
                      {t('users.displayName')}
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                    >
                      {t('users.email')}
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                    >
                      {t('users.logo') || 'Logo'}
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                    >
                      {t('users.createdAt')}
                    </TableCell>
                  </TableRow>
                </TableHeader>

                {/* Table Body */}
                <TableBody>
                  {users.map((user) => (
                    <TableRow
                      key={user.id}
                      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                      onClick={() => handleRowClick(user.id)}
                    >
                      <TableCell className="px-5 py-4 sm:px-6 text-start">
                        <span className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                          {user.id}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                        <span className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                          {user.name}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                        <span className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                          {user.display_name}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                        {user.email}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                        {user.logo_url && (
                          <div className="w-10 h-10 flex items-center gap-2">
                            <img 
                              src={user.logo_url} 
                              alt={`${user.name} logo`} 
                              className="max-h-10 max-w-full object-contain"
                            />
                          </div>
                        )}

                      </TableCell>
                      <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                        {new Date(user.created_at).toLocaleDateString('en-US')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          
          {/* Pagination */}
          <div className="border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-center p-4">
              <PaginationWithIcon
                totalPages={pagination.total_pages}
                initialPage={pagination.current_page}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        </div>
      </div>
    </NewAppLayout>
  );
}
