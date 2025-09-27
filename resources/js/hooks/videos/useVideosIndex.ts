import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';

interface Project {
  id: number;
  meta: {
    title: string;
    covers?: {
      selected: string;
    }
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

interface Filters {
  platform_id: number | null;
  user_id: number | null;
  status: number | null;
}

interface User {
  id: number;
  name: string;
  is_platform?: boolean;
}

export interface Props {
  projects: Project[];
  pagination: PaginationData;
  users?: User[];
  platforms?: User[];
  filters?: Filters;
}

export default function useVideosIndex(initialProps: Props) {
  const [projects, setProjects] = useState<Project[]>(initialProps.projects);
  const [pagination, setPagination] = useState<PaginationData>(initialProps.pagination);
  const [selectedProjects, setSelectedProjects] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const [filters, setFilters] = useState<Filters | undefined>(initialProps.filters);

  // Update local state when props change (for pagination)
  useEffect(() => {
    setProjects(initialProps.projects);
    setPagination(initialProps.pagination);
    if (initialProps.filters) {
      setFilters(initialProps.filters);
      // Also update the filter state variables
      setSelectedplatform(initialProps.filters.platform_id?.toString() || '');
      setSelectedUser(initialProps.filters.user_id?.toString() || '');
      setSelectedStatus(initialProps.filters.status?.toString() || '');
    }
  }, [initialProps.projects, initialProps.pagination, initialProps.filters]);

  // Handle select all functionality
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(projects.map(project => project.id));
    }
    setSelectAll(!selectAll);
  };

  // Handle selecting individual project
  const handleSelectProject = (id: number) => {
    if (selectedProjects.includes(id)) {
      setSelectedProjects(selectedProjects.filter(projectId => projectId !== id));
    } else {
      setSelectedProjects([...selectedProjects, id]);
    }
  };

  // Update selectAll state when individual selections change
  useEffect(() => {
    if (projects.length > 0 && selectedProjects.length === projects.length) {
      setSelectAll(true);
    } else {
      setSelectAll(false);
    }
  }, [selectedProjects, projects]);

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Filter values derived from filters state or empty string
  const [selectedplatform, setSelectedplatform] = useState<string>(filters?.platform_id?.toString() || '');
  const [selectedUser, setSelectedUser] = useState<string>(filters?.user_id?.toString() || '');
  const [selectedStatus, setSelectedStatus] = useState<string>(filters?.status?.toString() || '');

  // Apply filters with current values
  const applyFilters = () => {
    applyFiltersWithValues(selectedplatform, selectedUser, selectedStatus);
  };
  
  // Apply filters with specified values
  const applyFiltersWithValues = (platformId: string, userId: string, status: string) => {
    // Build query parameters
    const params: Record<string, any> = { page: 1 }; // Always start from page 1 when applying filters
    
    // Add filter params if selected
    if (platformId) {
      params.platform_id = platformId;
    }
    
    if (userId) {
      params.user_id = userId;
    }
    
    if (status) {
      params.status = status;
    }
    
    // Navigate to filtered view
    router.get(
      `/videos/index`,
      params,
      {
        preserveState: true,
        preserveScroll: true,
        only: ['projects', 'pagination', 'filters'],
        onSuccess: (page) => {
          setProjects(page.props.projects as Project[]);
          setPagination(page.props.pagination as PaginationData);
          setFilters(page.props.filters as Filters);
          // Reset selected projects when filter changes
          setSelectedProjects([]);
          setSelectAll(false);
          // Scroll to top after filter change
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    );
  };

  // Handle platform filter change - immediately apply filter
  const handleplatformFilterChange = (platformId: string) => {
    setSelectedplatform(platformId);
    // Apply filters immediately with the new platform value
    applyFiltersWithValues(platformId, selectedUser, selectedStatus);
  };
  
  // Handle user filter change - immediately apply filter
  const handleUserFilterChange = (userId: string) => {
    setSelectedUser(userId);
    // Apply filters immediately with the new user value
    applyFiltersWithValues(selectedplatform, userId, selectedStatus);
  };
  
  // Handle status filter change - immediately apply filter
  const handleStatusFilterChange = (status: string) => {
    setSelectedStatus(status);
    // Apply filters immediately with the new status value
    applyFiltersWithValues(selectedplatform, selectedUser, status);
  };
  
  // Load data for pagination
  const loadPage = (page: number) => {
    // Build query parameters
    const params: Record<string, any> = { page };
    
    // Add filters if they exist
    if (selectedplatform) {
      params.platform_id = selectedplatform;
    }
    
    if (selectedUser) {
      params.user_id = selectedUser;
    }
    
    if (selectedStatus) {
      params.status = selectedStatus;
    }
    
    // Navigate to the new page with current filters
    router.get(
      `/videos/index`,
      params,
      {
        preserveState: true,
        preserveScroll: true,
        only: ['projects', 'pagination', 'filters'],
        onSuccess: (page) => {
          // Update the state with new data
          setProjects(page.props.projects as Project[]);
          setPagination(page.props.pagination as PaginationData);
          if (page.props.filters) {
            setFilters(page.props.filters as Filters);
          }
          // Reset selected projects when page changes
          setSelectedProjects([]);
          setSelectAll(false);
          // Scroll to top after page change
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    );
  };
  
  // Function to refresh data every 5 seconds
  useEffect(() => {
    const intervalId = setInterval(() => {
      // Build query parameters for the current state
      const params: Record<string, any> = { 
        page: pagination.current_page
      };
      
      // Add filters if they exist
      if (selectedplatform) {
        params.platform_id = selectedplatform;
      }
      
      if (selectedUser) {
        params.user_id = selectedUser;
      }
      
      if (selectedStatus) {
        params.status = selectedStatus;
      }
      
      // Use current page and filters from state
      router.get('/videos/index', params, {
        only: ['projects', 'pagination', 'filters'],
        preserveState: true,
        onSuccess: (page) => {
          setProjects(page.props.projects as Project[]);
          setPagination(page.props.pagination as PaginationData);
          if (page.props.filters) {
            setFilters(page.props.filters as Filters);
          }
          // Scroll to top after refresh (only if page changed)
          if ((page.props.pagination as PaginationData).current_page !== pagination.current_page) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      });
    }, 20000);

    // Clear interval on component unmount
    return () => clearInterval(intervalId);
  }, [pagination.current_page, selectedplatform, selectedUser, selectedStatus]);

  // Delete selected projects
  const deleteSelectedProjects = async () => {
    if (selectedProjects.length === 0) {
      return;
    }
    
    try {
      const response = await axios.delete('/videos/delete', {
        data: { project_ids: selectedProjects }
      });
      
      // Refresh data after successful deletion
      if (response.data.success) {
        // Use current page and filters from state
        const params: Record<string, any> = { 
          page: pagination.current_page
        };
        
        // Add filters if they exist
        if (selectedplatform) {
          params.platform_id = selectedplatform;
        }
        
        if (selectedUser) {
          params.user_id = selectedUser;
        }
        
        if (selectedStatus) {
          params.status = selectedStatus;
        }
        
        // Reload data
        router.get('/videos/index', params, {
          only: ['projects', 'pagination', 'filters'],
          preserveState: true,
          onSuccess: (page) => {
            setProjects(page.props.projects as Project[]);
            setPagination(page.props.pagination as PaginationData);
            if (page.props.filters) {
              setFilters(page.props.filters as Filters);
            }
            setSelectedProjects([]);
            setSelectAll(false);
            // Scroll to top after deletion
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
    } catch (error) {
      console.error('Error deleting projects:', error);
    }
  };

  // Send selected projects to montage
  const bulkMontage = async () => {
    if (selectedProjects.length === 0) {
      return;
    }
    
    try {
      // Show confirmation to the user
      if (!confirm(`Are you sure you want to send ${selectedProjects.length} videos to montage?`)) {
        return;
      }

      // Process each selected project sequentially
      for (const projectId of selectedProjects) {
        await router.post(route('videos.send-to-montage'), { video_id: projectId });
      }
      
      // Refresh the page after all projects are processed
      // Use current page and filters from state
      const params: Record<string, any> = { 
        page: pagination.current_page
      };
      
      // Add filters if they exist
      if (selectedplatform) {
        params.platform_id = selectedplatform;
      }
      
      if (selectedUser) {
        params.user_id = selectedUser;
      }
      
      if (selectedStatus) {
        params.status = selectedStatus;
      }
      
      // Reload data
      router.get('/videos/index', params, {
        only: ['projects', 'pagination', 'filters'],
        preserveState: true,
        onSuccess: (page) => {
          setProjects(page.props.projects as Project[]);
          setPagination(page.props.pagination as PaginationData);
          if (page.props.filters) {
            setFilters(page.props.filters as Filters);
          }
          setSelectedProjects([]);
          setSelectAll(false);
          // Scroll to top after operation
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });

    } catch (error) {
      console.error('Error sending projects to montage:', error);
    }
  };

  return {
    // Data
    projects,
    pagination,
    selectedProjects,
    selectAll,
    
    // Filter state
    selectedplatform,
    selectedUser,
    selectedStatus,
    
    // Project selection handlers
    handleSelectAll,
    handleSelectProject,
    
    // Filter handlers
    handleplatformFilterChange,
    handleUserFilterChange,
    handleStatusFilterChange,
    applyFilters,
    applyFiltersWithValues,
    
    // Action handlers
    deleteSelectedProjects,
    bulkMontage,
    
    // Utilities
    formatDate,
    loadPage,
  };
}
