import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { t } from 'i18next';

interface PaginationProps {
  current_page?: number;
  last_page?: number;
  total?: number;
  perPage?: number;
  pagination?: {
    current_page: number;
    last_page: number;
  };
  baseUrl?: string;
  onlyProps?: string[];
  onPageChange?: (page: number) => void;
  onChange?: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ 
  pagination, 
  current_page: directCurrentPage,
  last_page: directLastPage,
  baseUrl, 
  onlyProps = ['data', 'pagination'],
  onPageChange,
  onChange
}) => {
  // Use either direct props or from pagination object
  const current_page = directCurrentPage || (pagination?.current_page || 1);
  const last_page = directLastPage || (pagination?.last_page || 1);
  
  const handlePageChange = (page: number) => {
    if (page < 1 || page > last_page || page === current_page) {
      return;
    }
    
    // Call the callback if provided (support both naming conventions)
    if (onPageChange) {
      onPageChange(page);
    } else if (onChange) {
      onChange(page);
    } else if (baseUrl) {
      // Default behavior: navigate with router and preserve existing query params
      const url = new URL(window.location.href);
      url.searchParams.set('page', page.toString());
      
      router.get(url.pathname + url.search, {}, {
        preserveState: true,
        preserveScroll: true,
        only: onlyProps,
        onSuccess: () => {
          // Scroll to top after page change
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  };
  
  const renderPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (last_page <= maxVisiblePages) {
      for (let i = 1; i <= last_page; i++) {
        pageNumbers.push(renderPageButton(i));
      }
    } else {
      pageNumbers.push(renderPageButton(1));
      if (current_page > 3) pageNumbers.push(renderEllipsis());

      let start = Math.max(2, current_page - 1);
      let end = Math.min(last_page - 1, current_page + 1);

      if (current_page <= 3) end = 5;
      if (current_page >= last_page - 2) start = Math.max(2, last_page - 4);

      for (let i = start; i <= end; i++) {
        pageNumbers.push(renderPageButton(i));
      }

      if (current_page < last_page - 2) pageNumbers.push(renderEllipsis());
      if (last_page > 1) pageNumbers.push(renderPageButton(last_page));
    }

    return pageNumbers;
  };

  const renderPageButton = (page: number) => (
    <li key={page} role="listitem">
      <button
        onClick={() => handlePageChange(page)}
        className={`flex items-center justify-center w-10 h-10 text-sm font-medium rounded-lg transition-colors ${
          current_page === page
            ? "text-brand-50 bg-brand-500 hover:bg-brand-600"
            : "text-brand-700 hover:bg-brand-500 hover:text-white dark:text-brand-400 dark:hover:text-white"
        }`}
        aria-label={`Go to page ${page}`}
        aria-current={current_page === page ? 'page' : undefined}
      >
        {page}
      </button>
    </li>
  );

  const renderEllipsis = () => (
    <li key="ellipsis" role="listitem">
      <span 
        className="flex items-center justify-center w-10 h-10 text-sm font-medium text-brand-700 dark:text-brand-400"
        aria-label="More pages"
      >
        ...
      </span>
    </li>
  );

  return (
    <nav aria-label="Pagination navigation" className="flex items-center justify-between gap-2 px-6 py-4 sm:justify-normal">
      {/* Previous button */}
      <button
        onClick={() => handlePageChange(current_page - 1)}
        disabled={current_page === 1}
        className={`flex items-center gap-2 rounded-lg border border-brand-300 bg-white px-2 py-2 text-sm font-medium text-brand-700 shadow-theme-xs hover:bg-brand-50 hover:text-brand-800 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-400 dark:hover:bg-white/[0.03] dark:hover:text-brand-200 sm:px-3.5 sm:py-2.5 transition-colors ${
          current_page === 1 ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        aria-label="Go to previous page"
      >
        <span className="inline sm:hidden">
          <svg
            className="fill-current"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M2.58203 9.99868C2.58174 10.1909 2.6549 10.3833 2.80152 10.53L7.79818 15.5301C8.09097 15.8231 8.56584 15.8233 8.85883 15.5305C9.15183 15.2377 9.152 14.7629 8.85921 14.4699L5.13911 10.7472L16.6665 10.7472C17.0807 10.7472 17.4165 10.4114 17.4165 9.99715C17.4165 9.58294 17.0807 9.24715 16.6665 9.24715L5.14456 9.24715L8.85919 5.53016C9.15199 5.23717 9.15184 4.7623 8.85885 4.4695C8.56587 4.1767 8.09099 4.17685 7.79819 4.46984L2.84069 9.43049C2.68224 9.568 2.58203 9.77087 2.58203 9.99715C2.58203 9.99766 2.58203 9.99817 2.58203 9.99868Z"
              fill=""
            />
          </svg>
        </span>
        <span className="hidden sm:inline">{t('common.previous')}</span>
      </button>

      {/* Mobile page indicator */}
      <span className="block text-sm font-medium text-brand-700 dark:text-brand-400 sm:hidden" aria-label="Current page information">
        Page {current_page} of {last_page}
      </span>

      {/* Desktop page numbers */}
      <ul role="list" aria-label="Page numbers" className="hidden items-center gap-0.5 sm:flex">
        {renderPageNumbers()}
      </ul>

      {/* Next button */}
      <button
        onClick={() => handlePageChange(current_page + 1)}
        disabled={current_page === last_page}
        className={`flex items-center gap-2 rounded-lg border border-brand-300 bg-white px-2 py-2 text-sm font-medium text-brand-700 shadow-theme-xs hover:bg-brand-50 hover:text-brand-800 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-400 dark:hover:bg-white/[0.03] dark:hover:text-brand-200 sm:px-3.5 sm:py-2.5 transition-colors ${
          current_page === last_page ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        aria-label="Go to next page"
      >
        <span className="hidden sm:inline">{t('common.next')}</span>
        <span className="inline sm:hidden">
          <svg
            className="fill-current"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M17.4165 9.9986C17.4168 10.1909 17.3437 10.3832 17.197 10.53L12.2004 15.5301C11.9076 15.8231 11.4327 15.8233 11.1397 15.5305C10.8467 15.2377 10.8465 14.7629 11.1393 14.4699L14.8594 10.7472L3.33203 10.7472C2.91782 10.7472 2.58203 10.4114 2.58203 9.99715C2.58203 9.58294 2.91782 9.24715 3.33203 9.24715L14.854 9.24715L11.1393 5.53016C10.8465 5.23717 10.8467 4.7623 11.1397 4.4695C11.4327 4.1767 11.9075 4.17685 12.2003 4.46984L17.1578 9.43049C17.3163 9.568 17.4165 9.77087 17.4165 9.99715C17.4165 9.99763 17.4165 9.99812 17.4165 9.9986Z"
              fill=""
            />
          </svg>
        </span>
      </button>
    </nav>
  );
};

export default Pagination;