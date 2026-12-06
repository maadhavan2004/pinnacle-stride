import React from 'react';
import { cn } from './utils';

interface LogoProps {
  className?: string;
  showText?: boolean;
  showSubtext?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({
  className,
  showText = true,
  showSubtext = false,
  size = 'md',
}) => {
  const sizeMap = {
    sm: { icon: 20, text: 'text-body font-semibold' },
    md: { icon: 24, text: 'text-body font-semibold' },
    lg: { icon: 28, text: 'text-h3 font-semibold' },
  };

  const { icon, text } = sizeMap[size];

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div className="ps-logo-mark shrink-0 flex items-center justify-center">
        <svg
          width={icon}
          height={icon}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L21.5 19.5H2.5L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
            className="text-text"
          />
          <path
            d="M7.5 19.5L12 11L14.5 15.5L17.5 9"
            stroke="var(--accent)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="17.5" cy="9" r="1.5" fill="var(--accent)" className="ps-logo-dot" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className={cn('tracking-tight text-text', text)}>
            Pinnacle<span className="text-text-muted font-normal">Stride</span>
          </span>
          {showSubtext && (
            <span className="text-caption text-text-subtle mt-1">Software Engineering</span>
          )}
        </div>
      )}
    </div>
  );
};
