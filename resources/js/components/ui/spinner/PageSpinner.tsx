import { useEffect, useState } from 'react';

export default function PageSpinner() {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkLoadingState = () => {
      const html = document.documentElement;
      const hasLoadingClass = html.classList.contains('nprogress-busy');
      setIsLoading(hasLoadingClass);
    };

    // Check initial state
    checkLoadingState();

    // Create a MutationObserver to watch for class changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          checkLoadingState();
        }
      });
    });

    // Start observing the html element
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    // Cleanup observer on unmount
    return () => {
      observer.disconnect();
    };
  }, []);

  if (!isLoading) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-white dark:bg-gray-900">
      <div className="animate-spin">
        <svg
          width="80"
          height="80"
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="#e5e7eb"
            strokeWidth="6"
          />
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="#604d8c"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="226.1946710584651"
            strokeDashoffset="169.64600329384882"
            transform="rotate(-90 40 40)"
          />
        </svg>
      </div>
    </div>
  );
} 