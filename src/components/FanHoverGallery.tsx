import React, { useState, useMemo } from 'react';

interface FanHoverGalleryProps {
  images: Array<string | undefined>;
  alt: string;
  onClick?: () => void;
  eager?: boolean;
}

/**
 * Clean luxury product image container: full-bleed primary image at rest,
 * smooth crossfade to secondary image + subtle zoom on hover without
 * shrinking or colliding with badges, wishlist icon, or Quick Add.
 */
export const FanHoverGallery: React.FC<FanHoverGalleryProps> = ({
  images,
  alt,
  onClick,
  eager = false
}) => {
  const [hovered, setHovered] = useState(false);

  const uniqueImages = useMemo(
    () => Array.from(new Set(images.filter((src): src is string => Boolean(src && src.trim())))).slice(0, 4),
    [images]
  );

  const primary = uniqueImages[0] || '';
  const secondary = uniqueImages[1] || '';

  return (
    <div
      onMouseEnter={() => {
        if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
          setHovered(true);
        }
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      className="relative w-full h-full cursor-pointer select-none overflow-hidden bg-[#EFEBE4]"
    >
      <img
        src={primary}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        width={400}
        height={500}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
          hovered ? 'scale-105' : 'scale-100'
        }`}
      />
      {secondary && secondary !== primary && (
        <img
          src={secondary}
          alt={`${alt} alternate view`}
          loading="lazy"
          decoding="async"
          width={400}
          height={500}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out pointer-events-none ${
            hovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
          }`}
        />
      )}
    </div>
  );
};
