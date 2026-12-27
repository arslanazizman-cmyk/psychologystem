import React from 'react';
import type { SiteSettings } from '../types';
import { isValidSafeUrl } from '../utils/validation';

interface SocialIconsProps {
  links: SiteSettings['socialLinks'];
  inverted?: boolean;
  showLabels?: boolean;
}

const ITEMS: {
  key: keyof SiteSettings['socialLinks'];
  label: string;
  svg: React.ReactNode;
}[] = [
  {
    key: 'youtube',
    label: 'YouTube',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z" />
      </svg>
    ),
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.34 6.34 0 0 0-.86-.06A6.33 6.33 0 0 0 5 20.1a6.33 6.33 0 0 0 10.81-4.43V8.9a8.18 8.18 0 0 0 4.78 1.54V7a4.85 4.85 0 0 1-1-.31Z" />
      </svg>
    ),
  },
  {
    key: 'facebook',
    label: 'Facebook',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
      </svg>
    ),
  },
  {
    key: 'x',
    label: 'X',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
      </svg>
    ),
  },
  {
    key: 'instagram',
    label: 'Instagram',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38a3.7 3.7 0 0 1 1.38-.9c.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 6.86a5.14 5.14 0 1 0 0 10.28 5.14 5.14 0 0 0 0-10.28Zm0 8.48a3.34 3.34 0 1 1 0-6.68 3.34 3.34 0 0 1 0 6.68Zm6.54-8.68a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0Z" />
      </svg>
    ),
  },
];

export const SocialIcons: React.FC<SocialIconsProps> = ({
  links,
  inverted = false,
  showLabels = false,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {ITEMS.map((item) => {
        const rawUrl = links[item.key];
        const safeUrl = isValidSafeUrl(rawUrl) && rawUrl && rawUrl !== '#' ? rawUrl : '';
        const isPlaceholder = !safeUrl;
        const baseClasses = inverted
          ? 'border border-white/25 text-white hover:bg-white hover:text-[#123D2D]'
          : 'border border-[#123D2D]/15 text-[#123D2D] hover:bg-[#123D2D] hover:text-white';

        if (isPlaceholder) {
          return (
            <span
              key={item.key}
              title={`${item.label} link can be configured in Admin Settings`}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium opacity-75 ${baseClasses}`}
              aria-label={`${item.label} (placeholder link not yet configured)`}
            >
              {item.svg}
              {showLabels && <span>{item.label}</span>}
            </span>
          );
        }

        return (
          <a
            key={item.key}
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow The Psychology Stem on ${item.label}`}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 ${baseClasses}`}
          >
            {item.svg}
            {showLabels && <span>{item.label}</span>}
          </a>
        );
      })}
    </div>
  );
};
