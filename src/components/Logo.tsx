import React from 'react';

interface LogoProps {
  inverted?: boolean;
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ inverted = false, compact = false }) => {
  const strokeColor = inverted ? '#FFFFFF' : '#123D2D';
  const leafFill = inverted ? '#EAF2ED' : '#245B43';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer soft shield / organic mind frame */}
        <path
          d="M20 36V19"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Left brain-branch hemisphere */}
        <path
          d="M20 20C14 20 9.5 16.5 9.5 11.5C9.5 7.5 12.6 4.8 16.2 4.8C17.8 4.8 19.2 5.4 20 6.4"
          stroke={strokeColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Right brain-branch hemisphere */}
        <path
          d="M20 20C26 20 30.5 16.5 30.5 11.5C30.5 7.5 27.4 4.8 23.8 4.8C22.2 4.8 20.8 5.4 20 6.4"
          stroke={strokeColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Central interconnected neural branches */}
        <path
          d="M20 19V7M20 13.5C17.5 13.5 15.5 12 14.5 10M20 13.5C22.5 13.5 24.5 12 25.5 10"
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Lower botanical stem leaves */}
        <path
          d="M20 28.5C15.5 28.5 12.5 25.8 12.5 22.8C15.8 22.8 18.8 24.8 20 28.5Z"
          fill={leafFill}
          fillOpacity={inverted ? 0.85 : 0.22}
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M20 28.5C24.5 28.5 27.5 25.8 27.5 22.8C24.2 22.8 21.2 24.8 20 28.5Z"
          fill={leafFill}
          fillOpacity={inverted ? 0.85 : 0.22}
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="14.5" cy="9.8" r="1.4" fill={strokeColor} />
        <circle cx="25.5" cy="9.8" r="1.4" fill={strokeColor} />
        <circle cx="20" cy="6.6" r="1.4" fill={strokeColor} />
      </svg>
      <span
        className={`font-display font-semibold tracking-tight leading-none ${
          compact ? 'text-base' : 'text-[1.0625rem]'
        } ${inverted ? 'text-white' : 'text-[#123D2D]'}`}
      >
        The Psychology Stem
      </span>
    </span>
  );
};
