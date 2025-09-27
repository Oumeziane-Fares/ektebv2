export interface User {
  id: number;
  name: string;
  display_name: string;
  email: string;
  created_at: string;
  is_customer?: number;
  logo_url?: string;
}

export interface PaginationInfo {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface UsersTableProps {
  users: User[];
}

export interface UsersPageProps {
  users: User[];
  pagination: PaginationInfo;
} 