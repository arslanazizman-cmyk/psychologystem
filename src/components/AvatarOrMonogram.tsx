import React, { useState } from 'react';

interface AvatarOrMonogramProps {
  src?: string;
  name: string;
  className?: string;
}

export const AvatarOrMonogram: React.FC<AvatarOrMonogramProps> = ({
  src,
  name,
  className = 'w-full aspect-[4/3]',
}) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .replace(/Dr\.\s*/i, '')
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#123D2D] to-[#245B43] flex flex-col items-center justify-center text-white select-none`}
        aria-label={name}
      >
        <span className="font-display text-3xl font-semibold tracking-tight">{initials || 'PS'}</span>
        <span className="mt-1 text-[11px] text-[#EAF2ED]/80">The Psychology Stem</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover object-top bg-[#EAF2ED]`}
    />
  );
};
