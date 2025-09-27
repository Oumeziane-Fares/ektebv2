import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { SharedProps } from '@/types';
import { useTranslation } from 'react-i18next';

/**
 * Vertical side navigation for User Settings pages.
 * Highlights the active item based on current URL.
 */
export default function UserSettingsSideLinks() {
  const { t } = useTranslation();
  const { url } = usePage<SharedProps>();

  const items: Array<{ href: string; labelKey: string; id: 'profile' | 'password' | 'appearance' | 'language' | 'preferences' }> = [
    { href: '/user_settings/profile', labelKey: 'userSettings.profile', id: 'profile' },
    { href: '/user_settings/password', labelKey: 'userSettings.password', id: 'password' },
    { href: '/user_settings/appearance', labelKey: 'userSettings.appearance', id: 'appearance' },
    { href: '/user_settings/language', labelKey: 'userSettings.language', id: 'language' },
    { href: '/user_settings/preferences', labelKey: 'userSettings.preferences', id: 'preferences' },
  ];

  const isActive = (itemHref: string, itemId: string): boolean => {
    // Profile is also active on base /user_settings
    if (itemId === 'profile') {
      return url === '/user_settings' || url.startsWith(itemHref);
    }
    return url.startsWith(itemHref);
  };

  return (
    <nav className="w-64 shrink-0">
      <ul className="flex flex-col gap-2">
        {items.map((item) => {
          const active = isActive(item.href, item.id);
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                className={`menu-item ${active ? 'menu-item-active' : 'menu-item-inactive'}`}
              >
                {t(item.labelKey)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}


