import React from 'react';
import { useTranslation } from 'react-i18next';

interface ProjectStatusBadgeProps {
  status: number;
}

const ProjectStatusBadge: React.FC<ProjectStatusBadgeProps> = ({ status }) => {
  const { t } = useTranslation();
  
  let statusKey = '';
  let statusClass = '';
  
  switch (status) {
    case 1:
      statusKey = 'downloading';
      statusClass = 'bg-blue-100 text-blue-800';
      break;
    case 2:
      statusKey = 'cutting';
      statusClass = 'bg-yellow-100 text-yellow-800';
      break;
    case 3:
      statusKey = 'analyzing';
      statusClass = 'bg-purple-100 text-purple-800';
      break;
    case 4:
      statusKey = 'readyForReview';
      statusClass = 'bg-green-100 text-green-800';
      break;
    default:
      statusKey = 'unknown';
      statusClass = 'bg-gray-100 text-gray-800';
  }
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass}`}>
      {t(`index.statusLabels.${statusKey}`)}
    </span>
  );
};

export default ProjectStatusBadge;
