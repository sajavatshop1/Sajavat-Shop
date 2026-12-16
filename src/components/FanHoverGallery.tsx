import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';

interface FanHoverGalleryProps {
  images: Array<string | undefined>;
  alt: string;
  onClick?: () => void;
  eager?: boolean;
}

/**
 * Refined Fan-Hover multi-image preview for product cards.
 * Keeps the primary image full-bleed at rest, and on desktop hover cleanly lifts & fans out
 * secondary views inside the frame without clipping or overlapping badges / Quick Add.
 */
export const FanHoverGallery: React.FC<FanHoverGalleryProps> = ({
  images,
  alt,
  onClick,
  eager = false
}) => {
  const [hovered, setHovered] = useState(false);

  const uniqueImages = useMemo(
    () => Array.from(new Set(images.filter((src): src is string => Boolean(src && src.trim())))).slice(0, 3),
    [images]
  );

  const primary = uniqueImages[0] || '';
  const fanExtras = uniqueImages.slice(1, 3);
  const canFan = fanExtras.length > 0;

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
      {/* Fanned secondary cards behind primary (positioned upper-center above Quick Add) */}
      {fanExtras.map((src, idx) => {
        const fanConfigs = [
          { x: -26, y: -12, rotate: -7 },
          { x: 26, y: -12, rotate: 7 }
        ];
        const cfg = fanConfigs[idx] || fanConfigs[0];

        return (
          <motion.div
            key={`${src}-${idx}`}
            initial={false}
            animate={
              hovered
                ? {
                    opacity: 1,
                    scale: 0.74,
                    x: cfg.x,
                    y: cfg.y,
                    rotate: cfg.rotate
                  }
                : {
                    opacity: 0,
                    scale: 0.85,
                    x: 0,
                    y: 0,
                    rotate: 0
                  }
            }
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 1 + idx }}
          >
            <div className="w-full h-full rounded-lg overflow-hidden border border-white/90 shadow-md bg-white">
              <img
                src={src}
                alt={`${alt} view ${idx + 2}`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        );
      })}

      {/* Primary Front Card */}
      <motion.div
        initial={false}
        animate={
          hovered
            ? canFan
              ? { scale: 0.76, y: -14 }
              : { scale: 1.04, y: 0 }
            : { scale: 1, y: 0 }
        }
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className={`relative w-full h-full z-10 overflow-hidden ${
          hovered && canFan ? 'rounded-lg border-2 border-white shadow-xl' : ''
        }`}
      >
        <img
          src={primary}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          width={400}
          height={500}
          className="w-full h-full object-cover"
        />
      </motion.div>
    </div>
  );
};
