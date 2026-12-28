import React from 'react';

interface LogoProps {
  inverted?: boolean;
  compact?: boolean;
}

const LOGO_IMAGE_SRC =
  './assets/aistudio/WhatsApp_Image_2026-12-27_at_8.28.07_PM_64a2b548.jpeg';

export const Logo: React.FC<LogoProps> = ({ inverted = false, compact = false }) => {
  const sizeClass = compact
    ? 'w-9 h-9'
    : inverted
      ? 'w-14 h-14'
      : 'w-11 h-11';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <img
        src={LOGO_IMAGE_SRC}
        alt="The Psychology Stem logo"
        className={`${sizeClass} rounded-full object-cover bg-white shrink-0 ${
          inverted ? 'ring-2 ring-white/25 p-0.5' : 'ring-1 ring-[#123D2D]/15'
        }`}
      />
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
