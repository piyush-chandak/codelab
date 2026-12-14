import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="7" fill="#161B22" />
        <rect
          x="0.75"
          y="0.75"
          width="30.5"
          height="30.5"
          rx="6.25"
          stroke="#30363D"
          strokeWidth="1.5"
        />
        <path
          d="M11.5 11L6.5 16L11.5 21"
          stroke="#3B82F6"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.5 11L25.5 16L20.5 21"
          stroke="#3B82F6"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17.5 9.5L14.5 22.5"
          stroke="#10B981"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[13px] font-bold tracking-tight text-neutral-900 dark:text-[#e6edf3]">
            CodeLab
          </span>
          <span className="mt-0.5 text-[9px] font-medium tracking-wide text-neutral-500 dark:text-[#8b949e]">
            - by Piyush
          </span>
        </div>
      )}
    </div>
  );
};
