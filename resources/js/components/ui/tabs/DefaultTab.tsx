import React from 'react';

export interface TabItem {
  key: string;
  title: string;
  content: React.ReactNode;
}

export interface DefaultTabProps {
  items: TabItem[];
  defaultActiveKey?: string;
  onChange?: (key: string) => void;
  className?: string;
}

/**
 * Boxed tabs (not underline). Nav only with custom background. Width fits content.
 */
const DefaultTab: React.FC<DefaultTabProps> = ({ items, defaultActiveKey, onChange, className = '' }) => {
  const firstKey = items[0]?.key;
  const [activeTab, setActiveTab] = React.useState<string>(defaultActiveKey || firstKey);

  React.useEffect(() => {
    if (defaultActiveKey && defaultActiveKey !== activeTab) {
      setActiveTab(defaultActiveKey);
    }
  }, [defaultActiveKey]);

  const handleSelect = (key: string) => {
    setActiveTab(key);
    onChange?.(key);
  };

  return (
    <div className={className}>
      {/* Navigation Tabs - background from CSS variable, width fits content */}
      <nav
        className="inline-flex w-max rounded-lg p-1 bg-gray-100 dark:bg-gray-950"
        role="tablist"
        aria-label="Tabs"
      >
        {items.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleSelect(tab.key)}
            className={`inline-flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
              activeTab === tab.key
                ? 'bg-white text-gray-900 shadow-theme-xs dark:bg-white/[0.03] dark:text-white'
                : 'bg-transparent text-gray-700 hover:text-gray-900 dark:text-white/70 dark:hover:text-white'
            }`}
            role="tab"
            aria-selected={activeTab === tab.key}
          >
            {tab.title}
          </button>
        ))}
      </nav>
      {/* No framed content area as requested */}
    </div>
  );
};

export default DefaultTab;


