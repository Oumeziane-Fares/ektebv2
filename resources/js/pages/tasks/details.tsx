import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import NewAppLayout from '@/layouts/NewAppLayout';
import Button from '@/components/ui/common/Button';
import MultiFileInput from '@/components/ui/common/MultiFileInput';
import axios from 'axios';
import { 
  ClockIcon, 
  BuildingIcon, 
  UserIcon, 
  TeamIcon, 
  DocumentTextIcon, 
  UploadCloudIcon, 
  FileDocumentIcon, 
  DocumentIcon,
  ChatBubbleIcon,   
  ChatIcon,
  CheckBadgeIcon,
  DownloadFileIcon
} from '@/components/icons';

interface Employee {
  id: number;
  name: string;
}

interface File {
  url: string;
  name: string;
  type: string;
  uploaded_at?: string;
}

interface ChatMessage {
  user_id: number;
  user_name: string;
  message: string;
  timestamp: string;
}

interface TaskDetails {
  id: number;
  title: string;
  description: string;
  status: number;
  status_key: string;
  platform_id: number;
  platform_name: string;
  user_id: number;
  user_name: string;
  employees: number[];
  employee_details: Employee[];
  files: File[];
  final_files: {
    [key: string]: any;
    final_covers?: File[];
    final_video?: File;
    tiktok_video?: File;
    srt_file?: File;
    pr_file?: File;
    ps_file?: File;
  };
  chat: ChatMessage[];
  created_date: string;
  created_at: string;
  updated_at: string;
}

interface TaskDetailsProps {
  task: TaskDetails;
}

const TaskDetails: React.FC<TaskDetailsProps> = ({ task }) => {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState(task.status_key);
  const [chatMessages, setChatMessages] = useState(task.chat);
  const [isUploading, setIsUploading] = useState(false);
  const [files, setFiles] = useState<File[]>(task.files);
  
  const statusOptions = [
    { key: 'draft', value: 0 },
    { key: 'processing', value: 1 },
    { key: 'quality_check', value: 2 },
    { key: 'delivered', value: 3 },
  ];
  
  // Update status
  const updateStatus = async (status: number) => {
    try {
      const response = await axios.post(route('tasks.update-status', task.id), { status });
      if (response.data.success) {
        // Update the active tab
        const newStatusKey = statusOptions.find(option => option.value === status)?.key || 'draft';
        setActiveTab(newStatusKey);
        
        // You could refresh the page here if needed
        // window.location.reload();
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };
  
  // Handle file upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const formData = new FormData();
    Array.from(e.target.files).forEach((file) => {
      formData.append('files[]', file);
    });
    
    setIsUploading(true);
    
    try {
      const response = await axios.post(route('tasks.add-files', task.id), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      
      if (response.data.success && response.data.files) {
        setFiles([...files, ...response.data.files]);
      }
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setIsUploading(false);
    }
  };
  
  // Send chat message
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    try {
      const response = await axios.post(route('tasks.add-chat-message', task.id), {
        message: message.trim()
      });
      
      if (response.data.success && response.data.chat_message) {
        setChatMessages([...chatMessages, response.data.chat_message]);
        setMessage('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  // Format file size
  const formatFileSize = (type: string): string => {
    if (type.includes('image')) return t('common.image');
    if (type.includes('pdf')) return 'PDF';
    if (type.includes('word') || type.includes('document')) return 'Document';
    if (type.includes('excel') || type.includes('sheet')) return 'Spreadsheet';
    if (type.includes('video')) return t('common.video');
    if (type.includes('audio')) return t('common.audio');
    return t('common.file');
  };
  
  return (
    <>
      <Head title={task.title || t('tasks.task_details')} />
      
       <NewAppLayout>
         <div className="container mx-auto">
           <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden">
             <div className="flex flex-col md:flex-row">
               {/* Task header */}
               <div className="w-full bg-gradient-to-r from-brand-500 to-brand-600 p-5">
                 <h1 className="text-2xl font-bold text-white">{task.title}</h1>
                 <div className="mt-2 flex items-center text-brand-100">
                   <span className="mr-2">
                    <ClockIcon size={20} />
                   </span>
                   <span>{task.created_date}</span>
                 </div>
               </div>
             </div>
             
             <div className="flex flex-col-reverse md:flex-row">

               {/* Left column - Task details */}
               <div className="md:w-2/3">
                 {/* Status tabs */}
                 <div className="flex border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-x-auto">
                   {statusOptions.map((status) => (
                     <button
                       key={status.key}
                       onClick={() => updateStatus(status.value)}
                       className={`px-6 py-4 text-sm font-medium transition-colors flex-shrink-0 ${
                         activeTab === status.key
                           ? 'border-b-2 border-brand-500 text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/20'
                           : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700/30'
                       }`}
                     >
                       {t(`tasks.statusTypes.${status.key}`)}
                     </button>
                   ))}
                 </div>
                 
                 {/* Task info */}
                 <div className="p-6 space-y-6">                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700">
                     <div>
                       <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-1">
                         <BuildingIcon size={16} />
                         {t('tasks.platform')}
                       </div>
                       <div className="text-gray-900 dark:text-white">{task.platform_name || '-'}</div>
                     </div>
                     
                     <div>
                       <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-1">
                         <ClockIcon size={16} />
                         {t('tasks.created_at')}
                       </div>
                       <div className="text-gray-900 dark:text-white">{task.created_date}</div>
                     </div>
                     
                     <div>
                       <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-1">
                         <UserIcon size={16} />
                         {t('tasks.user')}
                       </div>
                       <div className="text-gray-900 dark:text-white">{task.user_name || '-'}</div>
                     </div>
                     
                     <div>
                       <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-1">
                         <TeamIcon size={16} />
                         {t('tasks.employees')}
                       </div>
                       <div className="text-gray-900 dark:text-white">
                         {task.employee_details.map(emp => emp.name).join(', ') || '-'}
                       </div>
                     </div>
                   </div>
                   
                   {/* Description */}
                   {task.description && (
                     <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                       <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                         <div className="text-sm font-medium text-gray-800 dark:text-gray-200 flex items-center gap-2">
                           <DocumentTextIcon size={20} className="text-gray-500 dark:text-gray-400" />
                           {t('tasks.description')}
                         </div>
                       </div>
                       <div className="p-4 whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                         {task.description}
                       </div>
                     </div>
                   )}
                   
                   {/* File upload */}
                   <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                     <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                       <div className="text-sm font-medium text-gray-800 dark:text-gray-200 flex items-center gap-2">
                         <UploadCloudIcon size={20} className="text-gray-500 dark:text-gray-400" />
                         {t('tasks.addFiles')}
                       </div>
                     </div>
                     <div className="p-4">
                       <MultiFileInput
                         name="files[]"
                         onChange={handleFileChange}
                         buttonLabel={t('tasks.choose_files')}
                         emptyText={t('tasks.no_files_selected')}
                         disabled={isUploading}
                       />
                     </div>
                   </div>
                   
                   {/* Project files */}
                   <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                     <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                       <div className="text-sm font-medium text-gray-800 dark:text-gray-200 flex items-center gap-2">
                         <DocumentIcon size={20} className="text-gray-500 dark:text-gray-400" />
                         {t('tasks.projectFiles')}
                       </div>
                     </div>
                     <div className="p-4">
                       {files.length === 0 ? (
                         <div className="flex flex-col items-center justify-center p-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
                        <DocumentIcon size={48} className="mb-2 text-gray-300 dark:text-gray-600" />
                           <p>{t('tasks.no_files_selected')}</p>
                         </div>
                       ) : (
                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                           {files.map((file, index) => (
                             <a
                               key={index}
                               href={file.url}
                               target="_blank"
                               rel="noopener noreferrer"
                               className="group flex items-center p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 hover:shadow-md transition-all duration-200"
                             >
                               <div className="text-xs font-medium px-2 py-1 rounded-md bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors">
                                 {formatFileSize(file.type)}
                               </div>
                               <div className="ml-2 flex-grow truncate">{file.name}</div>
                               <div className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400">
                                 <DownloadFileIcon size={20} />
                               </div>
                             </a>
                           ))}
                         </div>
                       )}
                     </div>
                   </div>
                   
                   {/* Final files */}
                   <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                     <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                       <div className="flex justify-between items-center">
                         <div className="text-sm font-medium text-gray-800 dark:text-gray-200 flex items-center gap-2">
                           <CheckBadgeIcon size={20} className="text-gray-500 dark:text-gray-400" />
                           {t('tasks.finalFiles')}
                         </div>
                         <Button
                           variant="outline"
                           size="sm"
                           onClick={() => window.location.href = route('tasks.upload', task.id)}
                           className="text-sm"
                         >
                           {t('tasks.uploadFinalFiles')}
                         </Button>
                       </div>
                     </div>
                     <div className="p-4">
                       {!task.final_files || Object.keys(task.final_files).length === 0 ? (
                         <div className="flex flex-col items-center justify-center p-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
                        <CheckBadgeIcon size={48} className="mb-2 text-gray-300 dark:text-gray-600" />
                           <p>{t('tasks.no_files_selected')}</p>
                         </div>
                       ) : (
                         <div className="space-y-6">
                           {/* Regular files */}
                           {Object.entries(task.final_files)
                             .filter(([key, value]) => key !== 'final_covers' && !Array.isArray(value))
                             .map(([key, file]: [string, any]) => (
                               <a
                                 key={key}
                                 href={file.url}
                                 target="_blank"
                                 rel="noopener noreferrer"
                                 className="flex items-center p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 hover:shadow-md transition-all duration-200"
                               >
                                 <div className="text-xs font-medium px-2 py-1 rounded-md bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 transition-colors">
                                   {key.replace('_', ' ')}
                                 </div>
                                 <div className="ml-2 flex-grow truncate">{file.name}</div>
                                 <div className="ml-2 text-gray-400 hover:text-green-500 dark:hover:text-green-400">
                                   <DownloadFileIcon size={20} />
                                 </div>
                               </a>
                           ))}
                           
                           {/* Cover images */}
                           {task.final_files.final_covers && task.final_files.final_covers.length > 0 && (
                             <div className="mt-4">
                               <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">{t('tasks.finalCovers')}</h3>
                               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                                 {(task.final_files.final_covers as File[]).map((cover, index) => (
                                   <a
                                     key={index}
                                     href={cover.url}
                                     target="_blank"
                                     rel="noopener noreferrer"
                                     className="group block aspect-square overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-400 transition-all duration-200"
                                   >
                                     <div className="relative w-full h-full">
                                       <img 
                                         src={cover.url} 
                                         alt={cover.name || `Cover ${index + 1}`}
                                         className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                       />
                                       <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                                         <DownloadFileIcon size={24} className="text-white" />
                                       </div>
                                     </div>
                                   </a>
                                 ))}
                               </div>
                             </div>
                           )}
                         </div>
                       )}
                     </div>
                   </div>
                 </div>
               </div>


                              {/* Right column - Chat */}
                              <div className="md:w-1/3 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                 <div className="sticky top-0 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-4 z-10">
                   <h2 className="text-xl font-bold flex items-center gap-2 text-brand-600 dark:text-brand-400">
                      <ChatIcon size={20} />
                     {t('tasks.chat')}
                   </h2>
                 </div>
                 
                 <div className="flex-grow overflow-y-auto p-4 space-y-4" style={{ height: 'calc(100vh - 350px)' }}>
                   {chatMessages.length === 0 ? (
                     <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                        <ChatIcon size={48} className="mb-2 text-gray-300 dark:text-gray-600" />
                       <p>{t('chat.noMessages')}</p>
                     </div>
                   ) : (
                     <div className="flex flex-col space-y-4">
                       {chatMessages.map((chat, index) => (
                         <div 
                           key={index} 
                           className={`flex ${
                             chat.user_id === task.user_id 
                               ? 'justify-start' 
                               : 'justify-end'
                           }`}
                         >
                           <div 
                             className={`p-3 rounded-lg max-w-[85%] shadow-sm ${
                               chat.user_id === task.user_id 
                                 ? 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-tr-xl rounded-bl-xl' 
                                 : 'bg-brand-500 text-white rounded-tl-xl rounded-br-xl'
                             }`}
                           >
                             <div className={`font-semibold text-sm ${
                               chat.user_id !== task.user_id ? 'text-brand-100' : 'text-brand-600 dark:text-brand-400'
                             }`}>
                               {chat.user_name}
                             </div>
                             <div className="mt-1 text-sm">{chat.message}</div>
                             <div className="text-xs mt-1 text-right opacity-75">
                               {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                 </div>
                 
                 <form onSubmit={sendMessage} className="sticky bottom-0 bg-gray-50 dark:bg-gray-900 p-4 border-t border-gray-200 dark:border-gray-700">
                   <div className="flex gap-2">
                     <input
                       type="text"
                       value={message}
                       onChange={(e) => setMessage(e.target.value)}
                       placeholder={t('chat.typeSomething')}
                       className="w-full p-2 px-4 border border-gray-300 dark:border-gray-600 rounded-full focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-800 dark:focus:ring-brand-400"
                     />
                     <Button 
                       type="submit" 
                       variant="primary" 
                       disabled={!message.trim()}
                       className="rounded-full px-4 min-w-[80px]"
                     >
                       {t('chat.send')}
                     </Button>
                   </div>
                 </form>
               </div>
               
               
             </div>
           </div>
         </div>
       </NewAppLayout>
    </>
  );
};

export default TaskDetails;
