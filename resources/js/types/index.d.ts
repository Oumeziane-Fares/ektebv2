import { LucideIcon } from 'lucide-react';
import type { Config } from 'ziggy-js';

// Auth data interface, contains the current user
export interface Auth {
    user: User;
}

// Shared props type for Inertia pages
export type SharedProps = {
  userTheme?: 'light' | 'dark';
  language?: 'ar' | 'en' | 'tr';
  auth?: {
    user?: {
      id: number;
      name: string;
      email: string;
      language?: string;
      translate_language?: string;
      date_format?: string;
    };
  };
  message?: {
    id?: string;
    type?: 'success' | 'error' | 'warning';
    titleKey?: string;
    messageKey?: string;
  };
  platforms?: Array<{
    id: number;
    name: string;
    [key: string]: any;
  }>;
  translateLang?: string;
  flash?: any;
  [key: string]: unknown;
};

// Breadcrumb item - represents a part of the top navigation bar
export interface BreadcrumbItem {
    title: string; // Item title
    href: string;  // Item link
}

// Navigation group for sidebar menu
export interface NavGroup {
    title: string;    // Group title
    items: NavItem[]; // Items in the group
}

// Single navigation item in the sidebar menu
export interface NavItem {
    title: string;             // Item title
    href: string;              // Item link
    icon?: LucideIcon | null;  // Optional icon for the item
    isActive?: boolean;        // Is the item currently active?
}

