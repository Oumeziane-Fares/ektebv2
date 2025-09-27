import { Link, usePage } from "@inertiajs/react";
import { SharedProps } from "@/types";
import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { useTranslation } from 'react-i18next';
import { useSidebar } from "../context/SidebarContext";
import { DashboardIcon, PlusSolidFullIcon, GearSolidFullIcon, RightFromBracketSolidFullIcon, CameraIcon, FileCameraIcon, ArticleIcon, UsersIcon, CubeIcon, NewsPaperIcon, FacebookIcon, TasksIcon} from "./icons";
import { useInitials } from "@/hooks/use-initials";
import React from 'react';

interface SidebarNavItemProps {
  name: string;
  href: string;
  className?: string;
  Icon?: React.ElementType<{ className?: string; size?: number | string }>;
}

const SidebarNavItem = ({ name, href, className = '', Icon }: SidebarNavItemProps) => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const { url } = usePage<SharedProps>();
  const isActive = typeof url === 'string' ? (url === href || url.startsWith(href + '/')) : false;

  return (
    <Link
      href={href}
      className={`group menu-item ${isActive ? 'menu-item-active' : 'menu-item-inactive'} ${!isExpanded && !isHovered ? 'lg:justify-center' : 'lg:justify-start'} ${className}`}
    >
      {Icon ? (
        <Icon className={`${isActive ? 'menu-item-icon-active' : 'menu-item-icon-inactive'}`} size={16} />
      ) : null}
      {(isExpanded || isHovered || isMobileOpen) && (
        <span className="menu-item-text">{name}</span>
      )}
    </Link>
  );
};

const ExpandableNavItem = ({ name, icon: Icon, subItems, isExpanded, isHovered, isMobileOpen }: ExpandableNavItemProps) => {
  const { url } = usePage<SharedProps>();
  const [isOpen, setIsOpen] = useState(false);
  
  // Check if any sub-item is active
  const isAnySubItemActive = subItems.some(item => 
    typeof url === 'string' ? (url === item.path || url.startsWith(item.path + '/')) : false
  );

  const { props } = usePage<{ auth?: { user?: { language?: string } } }>();
  const userLanguage = props?.auth?.user?.language || 'en';
  const isRTL = userLanguage === 'ar';




  
  // Check if main item should be considered active
  const isMainItemActive = isAnySubItemActive;
  
  // Auto-expand if any sub-item is active
  useEffect(() => {
    if (isAnySubItemActive) {
      setIsOpen(true);
    }
  }, [isAnySubItemActive]);

  const toggleOpen = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="space-y-1">
      {/* Main button */}
      <button
        onClick={toggleOpen}
        className={`group menu-item w-full ${isMainItemActive ? 'menu-item-active' : 'menu-item-inactive'} ${!isExpanded && !isHovered ? 'lg:justify-center' : 'lg:justify-start'}`}
      >
        {Icon ? (
          <Icon className={`${isMainItemActive ? 'menu-item-icon-active' : 'menu-item-icon-inactive'}`} size={16} />
        ) : null}
        {(isExpanded || isHovered || isMobileOpen) && (
          <div className="flex justify-between items-center w-full">
            <span className="menu-item-text">{name}</span>
            <svg
              className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        )}
      </button>
      
      {/* Sub-items */}
      {(isExpanded || isHovered || isMobileOpen) && isOpen && (
        <div className={`${isRTL ? 'mr-4' : 'ml-4'} space-y-1`}>
          {subItems.map((subItem, index) => {
            const isSubItemActive = typeof url === 'string' ? (url === subItem.path || url.startsWith(subItem.path + '/')) : false;
            
            return (
              <Link
                key={index}
                href={subItem.path}
                className={`group block px-3 py-2 text-sm rounded-md transition-colors ${
                  isSubItemActive 
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-300' 
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                }`}
              >
                {subItem.name}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface NavItem {
  icon?: ComponentType<{ className?: string; size?: number | string }>;
  name: string;
  path?: string;
  subItems?: {
    name: string;
    path: string;
    pro?: boolean;
    new?: boolean;
  }[];
  pro?: boolean;
  new?: boolean;
}

interface ExpandableNavItemProps {
  name: string;
  icon?: React.ElementType<{ className?: string; size?: number | string }>;
  subItems: {
    name: string;
    path: string;
  }[];
  isExpanded: boolean;
  isHovered: boolean;
  isMobileOpen: boolean;
}

const AppSidebar: React.FC = () => {
  const { isExpanded, isHovered, isMobileOpen, setIsHovered } = useSidebar();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const getInitials = useInitials();
  const { props } = usePage<SharedProps>();
  const user = props?.auth?.user;

  const initials = user?.name ? getInitials(user.name) : '';
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isVideosExpanded, setIsVideosExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: NavItem[] = [
    { 
      name: t('navigation.dashboard'), 
      path: '/dashboard', 
      icon: DashboardIcon
    },

  ];

  const videosSubItems = [
    {
      name: t('navigation.newVideo'),
      path: '/videos/create'
    },
    {
      name: t('navigation.index'),
      path: '/videos/index'
    },
    {
      name: t('navigation.feedIndex'),
      path: '/videos/feed/index'
    },
    {
      name: t('navigation.feedCreate'),
      path: '/videos/feed/create'
    },
    {
      name: t('navigation.feedControl'),
      path: '/videos/feed/control'
    }

  ];



  const shortsSubItems = [
    {
      name: t('navigation.newShorts'),
      path: '#'
    },
    {
      name: t('navigation.shortsIndex'),
      path: '#'
    }
  ];

  const articlesSubItems = [
    {
      name: t('navigation.newArticle'),
      path: '/articles/create'
    },
    {
      name: t('navigation.articlesIndex'),
      path: '/articles/index'
    }
  ];


  const platformsSubItems = [
    {
    name: t('navigation.platforms'),
    path: '/platforms',
    icon: NewsPaperIcon
  },
  ];

  const socialMediaSubItems = [
    {
      name: t('navigation.socialMediaIndex'),
      path: '/social-media/index'
    },
    {
      name: t('navigation.socialMediaCreate'),
      path: '/social-media/create'
    }
  ];
  const tasksSubItems = [
    {
      name: t('navigation.tasksCreate'),
      path: '/tasks/create'
    },
    {
      name: t('navigation.tasksIndex'),
      path: '/tasks/index'
    }
  ];

  const renderMenuItems = (items: NavItem[], type: string) => {
    return items.map((item, index) => (
      <div key={`${type}-${index}`} className="px-1 ">
        <SidebarNavItem name={item.name} href={item.path || '#'} Icon={item.icon} />
      </div>
    ));
  };

  return (
    <aside
      className={`fixed top-0 z-50 flex flex-col h-screen px-2 bg-gray-25 dark:bg-gray-950 dark:border-gray-800 text-gray-900 transition-all duration-300 ease-in-out border-gray-200 
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : (isRTL ? "translate-x-full" : "-translate-x-full")}
        lg:translate-x-0
        ${isRTL ? 'right-0 border-l' : 'left-0 border-r'}
        pt-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="py-4 flex justify-center">
        <Link href="/dashboard">
          {(isExpanded || isHovered || isMobileOpen) ? (
            <span className="inline-flex">
              <img
                src="/images/logo/ekteb-logo-light.svg"
                alt="Ekteb Logo"
                className="h-4 w-auto block dark:hidden"
              />
              <img
                src="/images/logo/ekteb-logo-dark.svg"
                alt="Ekteb Logo Dark"
                className="h-4 w-auto hidden dark:block"
              />
            </span>
          ) : (
            <span className="inline-flex">
              <img
                src="/images/logo/ekteb-icon-light.svg"
                alt="Ekteb Icon"
                className="h-4 w-auto block dark:hidden"
              />
              <img
                src="/images/logo/ekteb-icon-dark.svg"
                alt="Ekteb Icon Dark"
                className="h-4 w-auto hidden dark:block"
              />
            </span>
          )}
        </Link>
      </div>
      
      <div className="flex flex-col flex-1 overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-4">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {(isExpanded || isHovered || isMobileOpen) ? (
                  t('navigation.mainMenu')
                ) : (
                  ""
                )}
              </h2>
              {renderMenuItems(navItems, "main")}
              
              {/* Videos expandable section */}
              <div className="px-1">
                <ExpandableNavItem
                  name={t('navigation.videos')}
                  icon={CameraIcon}
                  subItems={videosSubItems}
                  isExpanded={isExpanded}
                  isHovered={isHovered}
                  isMobileOpen={isMobileOpen}
                />
              </div>





              {/* Shorts expandable section */}
              <div className="px-1">
                <ExpandableNavItem
                  name={t('navigation.shorts')}
                  icon={FileCameraIcon}
                  subItems={shortsSubItems}
                  isExpanded={isExpanded}
                  isHovered={isHovered}
                  isMobileOpen={isMobileOpen}
                />
              </div>

              {/* Articles expandable section */}
              <div className="px-1">
                <ExpandableNavItem
                  name={t('navigation.articles')}
                  icon={ArticleIcon}
                  subItems={articlesSubItems}
                  isExpanded={isExpanded}
                  isHovered={isHovered}
                  isMobileOpen={isMobileOpen}
                />
              </div>


              {/* Platforms expandable section */}
              <div className="px-1">
                <ExpandableNavItem
                  name={t('navigation.platforms')}
                  icon={NewsPaperIcon}
                  subItems={platformsSubItems}
                  isExpanded={isExpanded}
                  isHovered={isHovered}
                  isMobileOpen={isMobileOpen}
                />
              </div>
     
              {/* Social Media expandable section */}
              <div className="px-1">
                <ExpandableNavItem
                  name={t('navigation.socialMedia')}
                  icon={FacebookIcon}
                  subItems={socialMediaSubItems}
                  isExpanded={isExpanded}
                  isHovered={isHovered}
                  isMobileOpen={isMobileOpen}
                />
              </div>


              {/* Tasks expandable section */}
              <div className="px-1">
                <ExpandableNavItem
                  name={t('navigation.tasks')}
                  icon={TasksIcon}
                  subItems={tasksSubItems}
                  isExpanded={isExpanded}
                  isHovered={isHovered}
                  isMobileOpen={isMobileOpen}
                />
              </div>

            </div>
          </div>
        </nav>

        {/* user card footer */}
        <div className="mt-auto py-2">
          {user && (
            <div ref={cardRef} className="relative px-2">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((v) => !v)}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-gray-200 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 ${
                  !isExpanded && !isHovered ? "lg:justify-center" : ""
                }`}
              >
                <div className="h-10 w-10 rounded-full bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-white flex items-center justify-center font-semibold">
                  {initials || '?'}
                </div>

                {(isExpanded || isHovered || isMobileOpen) && (
                  <div className="flex flex-col min-w-0 text-left">
                    <p className="text-sm font-medium truncate text-gray-800 dark:text-gray-100">
                      {user?.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user?.email}
                    </p>
                  </div>
                )}
              </button>

              {isUserMenuOpen && (
                <div
                  className={`absolute ${isRTL ? 'right-2' : 'left-2'} bottom-12 z-50 w-56 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-lg py-1`}
                >
                  <Link
                    href="/user_settings/profile"
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <GearSolidFullIcon size={16} className="text-current" />
                    <span>{t('navigation.settings')}</span>
                  </Link>

                  <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <RightFromBracketSolidFullIcon size={16} className="text-current" />
                    <span>{t('navigation.logout')}</span>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;