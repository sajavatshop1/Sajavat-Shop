import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';

interface FanHoverGalleryProps {
  images: Array<string | undefined>;
  alt: string;
  onClick?: () => void;
  eager?: boolean;
}

/**
 * Custom Fan-Hover multi-image preview for product cards (Tailwind + Motion).
 * At rest, shows the primary photo full-bleed. On hover, fans out up to 3 secondary
 * product gallery photos behind the primary card with smooth spring physics.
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
  const fanExtras = uniqueImages.slice(1, 4);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      className="relative w-full h-full cursor-pointer select-none overflow-hidden bg-[#EFEBE4]"
    >
      {/* Fanned secondary cards behind primary */}
      {fanExtras.map((src, idx) => {
        const fanConfigs = [
          { x: -24, y: 6, rotate: -9 },
          { x: 24, y: 6, rotate: 9 },
          { x: 0, y: -12, rotate: -3 }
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
                    scale: 0.82,
                    x: cfg.x,
                    y: cfg.y,
                    rotate: cfg.rotate
                  }
                : {
                    opacity: 0,
                    scale: 0.9,
                    x: 0,
                    y: 0,
                    rotate: 0
                  }
            }
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="absolute inset-0 p-1 pointer-events-none"
            style={{ zIndex: 1 + idx }}
          >
            <div className="w-full h-full rounded-md overflow-hidden border-2 border-white shadow-lg bg-white">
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
            ? fanExtras.length > 0
              ? { scale: 0.84, y: 2 }
              : { scale: 1.04, y: 0 }
            : { scale: 1, y: 0 }
        }
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className={`relative w-full h-full z-10 overflow-hidden ${
          hovered && fanExtras.length > 0 ? 'rounded-md border-2 border-white shadow-xl' : ''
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
