import React, { useState, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import Input from '../../components/ui/common/Input';
import MultiSelect from '../../components/ui/common/MultiSelect';
import MultiFileInput from '../../components/ui/common/MultiFileInput';
import Button from '../../components/ui/common/Button';
import NewAppLayout from '@/layouts/NewAppLayout';

type Platform = {
  id: number;
  name: string;
};

type Employee = {
  id: number;
  name: string;
};

interface CreateTaskProps {
  platforms: Platform[];
  employees: Employee[];
}

const CreateTask: React.FC<CreateTaskProps> = ({ platforms, employees }) => {
  const { t } = useTranslation();
  
  // Transform data for MultiSelect component
  const platformOptions = platforms.map(platform => ({
    value: platform.id.toString(),
    text: platform.name
  }));
  
  const employeeOptions = employees.map(employee => ({
    value: employee.id.toString(),
    text: employee.name
  }));
  
  // Form handling with Inertia
  const { data, setData, post, processing, errors } = useForm({
    title: '',
    platform_id: '',
    employees: [] as string[],
    description: '',
    files: [] as File[]
  });
  
  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setData('files', Array.from(e.target.files));
    }
  };
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert platform_id to number
    const formData = {
      ...data,
      platform_id: parseInt(data.platform_id),
      // Convert employee IDs from string to number
      employees: data.employees.map(id => parseInt(id))
    };
    
    post(route('tasks.store'), {
      forceFormData: true,
    });
  };
  
  return (
    <>
      <Head title={t('tasks.create_task')} />
      
        <NewAppLayout>
        <div className="container mx-auto p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg" >
            <h1 className="text-2xl font-semibold mb-6">{t('tasks.create_task')}</h1>
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              {/* Title */}
              <Input
                name="title"
                placeholder={t('tasks.enterTitle')}
                value={data.title}
                onChange={(e) => setData('title', e.target.value)}
                error={errors.title ? true : false}
              />
              
              {/* Platform */}
              <div>
                <MultiSelect
                  label={t('tasks.platform')}
                  options={platformOptions}
                  onChange={(selected) => setData('platform_id', selected[0] || '')}
                  className={errors.platform_id ? 'error' : ''}
                />
                {errors.platform_id && (
                  <p className="mt-1 text-sm text-red-600">{errors.platform_id}</p>
                )}
              </div>
              
              {/* Employees */}
              <div>
                <MultiSelect
                  label={t('tasks.employees')}
                  options={employeeOptions}
                  onChange={(selected) => setData('employees', selected)}
                  className={errors.employees ? 'error' : ''}
                />
                {errors.employees && (
                  <p className="mt-1 text-sm text-red-600">{errors.employees}</p>
                )}
              </div>
              
              {/* Description */}
              <textarea className="w-full border border-gray-300 dark:border-gray-700 rounded-md p-2 min-h-[150px] resize-y dark:bg-gray-900"
                name="description"
                placeholder={t('tasks.enterDescription')}
                value={data.description}
                onChange={(e) => setData('description', e.target.value)}
                rows={5}
              />
              
              {/* Files */}
              <div>
                <MultiFileInput
                  name="files[]"
                  onChange={handleFileChange}
                  buttonLabel={t('tasks.choose_files')}
                  emptyText={t('tasks.no_files_selected')}
                  className={errors.files ? 'error' : ''}
                />
                {errors.files && (
                  <p className="mt-1 text-sm text-red-600">{errors.files}</p>
                )}
              </div>
              
              {/* Submit Button */}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={processing}
                >
                  {t('tasks.create')}
                </Button>
              </div>
            </div>
          </form>
        </div>
        </NewAppLayout>
    </>
  );
};

export default CreateTask;
