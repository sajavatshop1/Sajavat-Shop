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
 * Luxury editorial SVG filigree & ambient motifs crafted for Sajavat Atelier.
 * Uses fine brass/champagne-gold line work, soft metallic gradients, and subtle glows.
 */
export const FestiveSvgMotif: React.FC<FestiveSvgProps> = ({
  kind,
  accentColor = '#D4AF37',
  secondaryColor = '#6E1B2A',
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
        <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="diyaGlow" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="brassBowl" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E8C97A" />
              <stop offset="50%" stopColor="#B68D40" />
              <stop offset="100%" stopColor="#7A5B21" />
            </linearGradient>
          </defs>
          <circle cx="36" cy="24" r="20" fill="url(#diyaGlow)" className={animated ? 'animate-pulse' : ''} />
          <path
            d="M36 13C39.2 18.5 40.8 22.4 40.8 25.5C40.8 28.4 38.6 30.6 36 30.6C33.4 30.6 31.2 28.4 31.2 25.5C31.2 22.4 32.8 18.5 36 13Z"
            fill="#FBBF24"
          />
          <path
            d="M36 18.5C37.6 21.4 38.3 23.4 38.3 25.2C38.3 26.8 37.3 28 36 28C34.7 28 33.7 26.8 33.7 25.2C33.7 23.4 34.4 21.4 36 18.5Z"
            fill="#FFFBEB"
          />
          <path
            d="M14 37C15.5 47.5 24.5 54 36 54C47.5 54 56.5 47.5 58 37C50 40.5 22 40.5 14 37Z"
            fill="url(#brassBowl)"
            stroke="#F3E3B3"
            strokeWidth="0.9"
          />
          <path d="M26 54.5H46" stroke="#B68D40" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'fairy_lights':
      return (
        <svg viewBox="0 0 400 32" fill="none" className="w-full h-8" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <radialGradient id="microBokeh" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
              <stop offset="35%" stopColor="#FDE68A" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M0 3 Q50 18 100 5 T200 5 T300 5 T400 3"
            stroke="#B68D40"
            strokeWidth="0.8"
            strokeOpacity="0.45"
            fill="none"
          />
          {[28, 72, 118, 166, 214, 262, 310, 358].map((cx, i) => {
            const cy = i % 2 === 0 ? 11 : 8;
            return (
              <g key={cx}>
                <circle cx={cx} cy={cy} r="7" fill="url(#microBokeh)" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="1.6"
                  fill="#FFFBEB"
                  className={animated ? 'animate-pulse' : ''}
                />
              </g>
            );
          })}
        </svg>
      );

    case 'toran':
      return (
        <svg viewBox="0 0 400 30" fill="none" className="w-full h-7" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 2 Q50 17 100 2 Q150 17 200 2 Q250 17 300 2 Q350 17 400 2"
            stroke="#B68D40"
            strokeWidth="1"
            strokeOpacity="0.6"
            fill="none"
          />
          {[25, 50, 75, 125, 150, 175, 225, 250, 275, 325, 350, 375].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, ${i % 3 === 1 ? 10 : 7})`}>
              <circle r="3.4" fill="#D97706" fillOpacity="0.85" stroke="#FDE68A" strokeWidth="0.6" />
              <circle r="1.3" fill="#FEF3C7" />
            </g>
          ))}
        </svg>
      );

    case 'santa_hat_bell':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="goldBell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F3E3B3" />
              <stop offset="55%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#8A6621" />
            </linearGradient>
          </defs>
          <path d="M32 10V15" stroke="#B68D40" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M22 28C22 20.5 26.5 16 32 16C37.5 16 42 20.5 42 28L46 42H18L22 28Z"
            fill="url(#goldBell)"
            stroke="#F3E3B3"
            strokeWidth="0.9"
          />
          <ellipse cx="32" cy="42" rx="14" ry="2.6" fill="#9A7225" />
          <circle cx="32" cy="46.5" r="2.5" fill="#F3E3B3" />
          <path d="M23 16C20 13 15 14 14 17C17 18 20 19 23 16Z" stroke="#166534" strokeWidth="1.2" fill="#166534" fillOpacity="0.35" />
          <circle cx="24" cy="17" r="1.8" fill="#991B1B" />
        </svg>
      );

    case 'pine_holly':
      return (
        <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
          <path
            d="M10 58C18 42 30 30 50 22M18 52L14 42M26 44L23 33M35 36L34 26M22 48L33 47M30 40L41 40"
            stroke="#166534"
            strokeOpacity="0.7"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="20" cy="48" r="2.4" fill="#800020" />
          <circle cx="25" cy="51" r="2" fill="#991B1B" />
          <circle cx="24" cy="45" r="1.8" fill="#D4AF37" />
        </svg>
      );

    case 'crescent_lantern':
      return (
        <svg viewBox="0 0 64 72" fill="none" className={className} aria-hidden="true">
          <line x1="36" y1="4" x2="36" y2="18" stroke="#B68D40" strokeWidth="1" strokeDasharray="2 2" />
          <path
            d="M36 18L43 24V42L36 48L29 42V24L36 18Z"
            stroke="#D4AF37"
            strokeWidth="1.2"
            fill="#6E1B2A"
            fillOpacity="0.18"
          />
          <circle cx="36" cy="33" r="4" fill="#FDE68A" fillOpacity="0.85" className={animated ? 'animate-pulse' : ''} />
          <path
            d="M24 14C19 16 16 21 16 27C16 33 19 38 24 40C17 40 12 34 12 27C12 20 17 14 24 14Z"
            fill="#D4AF37"
            fillOpacity="0.9"
          />
        </svg>
      );

    case 'tricolour_ribbon':
      return (
        <svg viewBox="0 0 400 6" fill="none" className="w-full h-1.5" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="triGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF9933" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#138808" stopOpacity="0.75" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="3" fill="url(#triGrad)" />
        </svg>
      );

    case 'kites':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <polygon points="32,10 48,26 32,44 16,26" stroke="#D4AF37" strokeWidth="1.3" fill={accentColor} fillOpacity="0.22" />
          <line x1="32" y1="10" x2="32" y2="44" stroke="#D4AF37" strokeWidth="0.9" />
          <path d="M16 26 Q32 18 48 26" stroke="#D4AF37" strokeWidth="0.9" fill="none" />
          <path d="M32 44 C35 50 28 54 31 60" stroke="#B68D40" strokeWidth="1" fill="none" />
        </svg>
      );

    case 'kalash':
    case 'modak_lotus':
    case 'lotus_saffron':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 14C37 22 39 30 32 40C25 30 27 22 32 14Z"
            stroke="#D4AF37"
            strokeWidth="1.2"
            fill={accentColor}
            fillOpacity="0.25"
          />
          <path
            d="M18 24C25 25 29 33 28 42C21 39 17 31 18 24Z"
            stroke="#D4AF37"
            strokeWidth="1.1"
            fill={secondaryColor}
            fillOpacity="0.2"
          />
          <path
            d="M46 24C39 25 35 33 36 42C43 39 47 31 46 24Z"
            stroke="#D4AF37"
            strokeWidth="1.1"
            fill={secondaryColor}
            fillOpacity="0.2"
          />
          <path d="M22 46H42" stroke="#B68D40" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'peacock_flute':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <ellipse cx="38" cy="22" rx="10" ry="14" transform="rotate(22 38 22)" stroke="#0F766E" strokeWidth="1.2" fill="#0F766E" fillOpacity="0.18" />
          <circle cx="38" cy="22" r="3" fill="#D4AF37" />
          <line x1="12" y1="48" x2="52" y2="32" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
          {[22, 28, 34, 40].map((x, i) => (
            <circle key={x} cx={x} cy={44 - i * 2.4} r="1" fill="#6E1B2A" />
          ))}
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="22" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2 3" />
          <circle cx="32" cy="32" r="14" stroke="#B68D40" strokeOpacity="0.55" strokeWidth="0.9" />
          <path
            d="M32 14L35 29L50 32L35 35L32 50L29 35L14 32L29 29L32 14Z"
            stroke="#D4AF37"
            strokeWidth="1.1"
            fill={accentColor}
            fillOpacity="0.22"
          />
          <circle cx="32" cy="32" r="2.5" fill="#FEF3C7" />
        </svg>
      );
  }
};
