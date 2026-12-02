import React from 'react';

interface SajavatLogoProps {
  className?: string;
  variant?: 'on-burgundy' | 'on-light' | 'badge' | 'compact' | 'horizontal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
}

export const SajavatLogo: React.FC<SajavatLogoProps> = ({
  className = '',
  variant = 'badge',
  size = 'md',
  showTagline = true,
}) => {
  // Dimension presets for the official horizontal brand logo image
  const imgSizeMap = {
    sm: 'h-9 w-auto',
    md: 'h-11 sm:h-12 w-auto',
    lg: 'h-14 sm:h-16 w-auto',
    xl: 'h-20 sm:h-24 w-auto',
  };

  const titleSizeMap = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-2xl sm:text-3xl',
    xl: 'text-3xl sm:text-4xl',
  };

  const taglineSizeMap = {
    sm: 'text-[10px]',
    md: 'text-[11px] sm:text-xs',
    lg: 'text-xs',
    xl: 'text-sm',
  };

  const imgSizeClass = imgSizeMap[size] || imgSizeMap.md;
  const titleSizeClass = titleSizeMap[size] || titleSizeMap.md;
  const taglineSizeClass = taglineSizeMap[size] || taglineSizeMap.md;

  // Variant styling
  const isDarkBg = variant === 'on-burgundy';
  const textColor = isDarkBg ? 'text-[#FFF9F2]' : 'text-[#800020]';
  const tagColor = isDarkBg ? 'text-[#F3E6D5]' : 'text-[#800020]/80';

  // Badge or Compact variant: standalone official logo image
  if (variant === 'badge' || variant === 'compact') {
    return (
      <img
        src="/logo.png"
        alt="Sajavat — Decore For Every Celebration"
        className={`${imgSizeClass} object-contain select-none ${className}`}
      />
    );
  }

  // Horizontal variant:
  // Displays the official logo image (wordmark + tagline)
  return (
    <div className={`inline-flex items-center select-none group ${className}`}>
      <img
        src="/logo.png"
        alt="Sajavat — Decore For Every Celebration"
        className={`${imgSizeClass} object-contain flex-shrink-0 transition-transform group-hover:scale-105`}
      />
    </div>
  );
};
