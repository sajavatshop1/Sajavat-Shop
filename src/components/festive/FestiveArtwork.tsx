import React from 'react';
import { FestiveElementKind } from '../../types';

interface FestiveSvgProps {
  kind: FestiveElementKind;
  accentColor?: string;
  secondaryColor?: string;
  customImageUrl?: string;
  animated?: boolean;
  className?: string;
}

/**
 * Bespoke minimal vector SVG illustrations for Sajavat's 24 festivals.
 * Designed to complement Sajavat's warm luxury aesthetic without emojis or clip-art.
 */
export const FestiveSvgMotif: React.FC<FestiveSvgProps> = ({
  kind,
  accentColor = '#D4AF37',
  secondaryColor = '#800020',
  customImageUrl,
  animated = true,
  className = 'w-14 h-14'
}) => {
  if (kind === 'custom_image' && customImageUrl) {
    return (
      <img
        src={customImageUrl}
        alt="Festive decoration"
        loading="lazy"
        className={`object-contain pointer-events-none select-none ${className}`}
      />
    );
  }

  switch (kind) {
    case 'diya':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 10C35.5 16 38 20.5 38 24.5C38 28 35.3 30.5 32 30.5C28.7 30.5 26 28 26 24.5C26 20.5 28.5 16 32 10Z"
            fill="#F59E0B"
            className={animated ? 'animate-pulse' : ''}
          />
          <path
            d="M32 16C34 19.5 35 22 35 24.2C35 26.2 33.7 27.6 32 27.6C30.3 27.6 29 26.2 29 24.2C29 22 30 19.5 32 16Z"
            fill="#FEF3C7"
          />
          <path
            d="M12 36C12 46.5 20.8 53 32 53C43.2 53 52 46.5 52 36H12Z"
            fill={secondaryColor}
            stroke={accentColor}
            strokeWidth="2"
          />
          <ellipse cx="32" cy="36" rx="20" ry="4" fill={accentColor} fillOpacity="0.85" />
        </svg>
      );

    case 'fairy_lights':
      return (
        <svg viewBox="0 0 320 34" fill="none" className="w-full h-8" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 6 Q40 22 80 8 T160 8 T240 8 T320 6"
            stroke={accentColor}
            strokeWidth="1.2"
            strokeOpacity="0.65"
            fill="none"
          />
          {[28, 66, 106, 146, 186, 226, 266, 302].map((cx, i) => (
            <g key={cx}>
              <circle
                cx={cx}
                cy={i % 2 === 0 ? 14 : 11}
                r="5"
                fill={i % 2 === 0 ? '#FDE68A' : accentColor}
                fillOpacity="0.28"
              />
              <circle
                cx={cx}
                cy={i % 2 === 0 ? 14 : 11}
                r="2.4"
                fill={i % 2 === 0 ? '#FEF3C7' : '#FBBF24'}
                className={animated ? 'animate-pulse' : ''}
              />
            </g>
          ))}
        </svg>
      );

    case 'toran':
      return (
        <svg viewBox="0 0 320 38" fill="none" className="w-full h-9" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 4 Q40 20 80 4 Q120 20 160 4 Q200 20 240 4 Q280 20 320 4" stroke="#166534" strokeWidth="1.8" fill="none" />
          {[20, 40, 60, 100, 120, 140, 180, 200, 220, 260, 280, 300].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={i % 3 === 1 ? 14 : 10}
              r="4.2"
              fill={i % 2 === 0 ? '#F59E0B' : '#EA580C'}
              stroke="#FDE68A"
              strokeWidth="0.8"
            />
          ))}
        </svg>
      );

    case 'santa_hat_bell':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M16 32C18 18 28 11 40 14C37 22 39 29 46 32H16Z" fill="#991B1B" />
          <circle cx="44" cy="15" r="4.5" fill="#FFFFFF" stroke="#E5E7EB" />
          <rect x="13" y="30" width="36" height="6.5" rx="3.2" fill="#FFFFFF" stroke="#E5E7EB" />
          <path d="M38 40C38 35 42 32 46 32C50 32 54 35 54 40V49H38V40Z" fill={accentColor} />
          <circle cx="46" cy="51.5" r="2.2" fill="#800020" />
        </svg>
      );

    case 'pine_holly':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M10 50C14 34 26 24 44 20C36 32 28 42 10 50Z" fill="#166534" fillOpacity="0.88" />
          <path d="M16 52C24 40 38 34 54 34C44 44 32 50 16 52Z" fill="#15803D" fillOpacity="0.82" />
          <circle cx="24" cy="40" r="3" fill="#991B1B" />
          <circle cx="30" cy="44" r="2.8" fill="#B91C1C" />
          <circle cx="28" cy="37" r="2.5" fill="#991B1B" />
        </svg>
      );

    case 'crescent_lantern':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M42 12C33 14 27 22 27 31C27 40 33 48 42 50C31 51 21 43 21 31C21 19 31 11 42 12Z"
            fill={accentColor}
          />
          <line x1="48" y1="6" x2="48" y2="22" stroke={accentColor} strokeWidth="1.5" />
          <path d="M42 22H54L56 36H40L42 22Z" fill={secondaryColor} stroke={accentColor} strokeWidth="1.5" />
          <circle cx="48" cy="29" r="3" fill="#FEF3C7" className={animated ? 'animate-pulse' : ''} />
        </svg>
      );

    case 'kites':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <polygon points="32,8 50,26 32,46 14,26" fill={accentColor} fillOpacity="0.9" stroke="#FFFFFF" strokeWidth="1.2" />
          <polygon points="32,8 50,26 32,26" fill={secondaryColor} fillOpacity="0.85" />
          <path d="M32 46 Q36 52 28 58" stroke={accentColor} strokeWidth="1.5" fill="none" />
        </svg>
      );

    case 'tricolour_ribbon':
      return (
        <svg viewBox="0 0 320 12" fill="none" className="w-full h-2.5" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="320" height="4" fill="#FF9933" />
          <rect x="0" y="4" width="320" height="4" fill="#FFFFFF" />
          <rect x="0" y="8" width="320" height="4" fill="#138808" />
        </svg>
      );

    case 'chakra':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="20" stroke="#1E3A8A" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="4" fill="#1E3A8A" />
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="12"
              x2="32"
              y2="52"
              stroke="#1E3A8A"
              strokeWidth="1.2"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
        </svg>
      );

    case 'kalash':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M22 22C18 14 24 8 32 10C40 8 46 14 42 22" fill="#15803D" />
          <circle cx="32" cy="18" r="6" fill="#92400E" />
          <path d="M22 24H42L46 38C46 47 40 54 32 54C24 54 18 47 18 38L22 24Z" fill={accentColor} stroke={secondaryColor} strokeWidth="1.5" />
        </svg>
      );

    case 'peacock_flute':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <ellipse cx="36" cy="24" rx="12" ry="16" transform="rotate(20 36 24)" fill="#0F766E" />
          <ellipse cx="36" cy="24" rx="7" ry="10" transform="rotate(20 36 24)" fill="#1D4ED8" />
          <circle cx="36" cy="24" r="3.5" fill={accentColor} />
          <rect x="10" y="42" width="44" height="5" rx="2.5" transform="rotate(-18 32 44)" fill={accentColor} stroke="#78350F" />
        </svg>
      );

    case 'modak_lotus':
    case 'lotus_saffron':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 14C38 22 40 32 32 42C24 32 26 22 32 14Z" fill={accentColor} />
          <path d="M18 24C26 26 30 34 28 44C20 40 16 32 18 24Z" fill={secondaryColor} fillOpacity="0.85" />
          <path d="M46 24C38 26 34 34 36 44C44 40 48 32 46 24Z" fill={secondaryColor} fillOpacity="0.85" />
        </svg>
      );

    case 'bonfire':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 10C40 22 46 30 42 40C39 46 25 46 22 40C18 30 24 22 32 10Z" fill="#EA580C" className={animated ? 'animate-pulse' : ''} />
          <path d="M32 20C36 27 38 33 36 39C34 42 30 42 28 39C26 33 28 27 32 20Z" fill="#FDE047" />
          <rect x="14" y="46" width="36" height="5" rx="2.5" transform="rotate(10 32 48)" fill="#78350F" />
          <rect x="14" y="46" width="36" height="5" rx="2.5" transform="rotate(-10 32 48)" fill="#92400E" />
        </svg>
      );

    case 'wheat_dhol':
    case 'rakhi_thread':
    case 'trishul_bell':
    case 'veena_floral':
    case 'dandiya_pots':
    case 'bow_arrow':
    case 'chalni_moon':
    case 'sun_basket':
    case 'rangoli':
    case 'sparkle_crest':
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="20" stroke={accentColor} strokeWidth="1.5" strokeDasharray="3 3" />
          <path
            d="M32 10L36 26L52 30L36 34L32 50L28 34L12 30L28 26L32 10Z"
            fill={accentColor}
            fillOpacity="0.9"
            stroke={secondaryColor}
            strokeWidth="1.2"
          />
          <circle cx="32" cy="30" r="4" fill="#FEF3C7" />
        </svg>
      );
  }
};
