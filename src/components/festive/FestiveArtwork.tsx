import React from 'react';
import { FestiveElementKind } from '../../types';

interface FestiveSvgProps {
  kind: FestiveElementKind;
  accentColor?: string;
  secondaryColor?: string;
  customImageUrl?: string;
  animated?: boolean;
  className?: string;
  themeId?: string;
}

/**
 * Rich, multi-layered boutique SVG decorations for Sajavat Atelier.
 * Combines metallic brass gradients, glowing ambient halos, botanical garlands,
 * hanging ornaments, and intricate cultural silhouettes.
 */
export const FestiveSvgMotif: React.FC<FestiveSvgProps> = ({
  kind,
  accentColor = '#D4AF37',
  secondaryColor = '#6E1B2A',
  customImageUrl,
  animated = true,
  className = 'w-20 h-20',
  themeId = ''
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

  const isChristmas = themeId.includes('christmas');

  switch (kind) {
    case 'diya':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="sajavatDiyaAura" cx="50%" cy="38%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.98" />
              <stop offset="30%" stopColor="#FBBF24" stopOpacity="0.65" />
              <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sajavatBrassDiya" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F6E2A8" />
              <stop offset="45%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#7C5818" />
            </linearGradient>
          </defs>
          {/* Ambient golden aura */}
          <circle cx="48" cy="34" r="32" fill="url(#sajavatDiyaAura)" />
          {/* Flickering flame */}
          <g
            style={{
              transformOrigin: '48px 46px',
              animation: animated ? 'sajavatFlameFlicker 2.4s ease-in-out infinite' : 'none'
            }}
          >
            <path
              d="M48 14C53.5 23 56.5 29.5 56.5 34.8C56.5 39.8 52.8 43.5 48 43.5C43.2 43.5 39.5 39.8 39.5 34.8C39.5 29.5 42.5 23 48 14Z"
              fill="#F59E0B"
            />
            <path
              d="M48 21.5C51.2 26.8 52.8 30.8 52.8 34.2C52.8 37.3 50.7 39.6 48 39.6C45.3 39.6 43.2 37.3 43.2 34.2C43.2 30.8 44.8 26.8 48 21.5Z"
              fill="#FEF3C7"
            />
            <circle cx="48" cy="35" r="2.2" fill="#FFFFFF" />
          </g>
          {/* Engraved brass diya vessel */}
          <path
            d="M15 50C17.5 66 30.5 75 48 75C65.5 75 78.5 66 81 50C68 55.5 28 55.5 15 50Z"
            fill="url(#sajavatBrassDiya)"
            stroke="#FFF2C6"
            strokeWidth="1.2"
          />
          <ellipse cx="48" cy="50" rx="33" ry="6.5" fill="#9A6F22" stroke="#F6E2A8" strokeWidth="1" />
          <ellipse cx="48" cy="50" rx="26" ry="3.8" fill="#5C3B0E" />
          {/* Pedestal base */}
          <path d="M35 75H61L64 81H32L35 75Z" fill="url(#sajavatBrassDiya)" stroke="#F6E2A8" strokeWidth="0.9" />
        </svg>
      );

    case 'fairy_lights':
      if (isChristmas) {
        return (
          <svg viewBox="0 0 600 64" fill="none" className="w-full h-12 sm:h-14" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <radialGradient id="xmasWarmBulb" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
                <stop offset="40%" stopColor="#FCD34D" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="xmasBaubleRed" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="55%" stopColor="#991B1B" />
                <stop offset="100%" stopColor="#450A0A" />
              </radialGradient>
              <radialGradient id="xmasBaubleGold" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="55%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#78350F" />
              </radialGradient>
            </defs>
            {/* Lush evergreen garland swags */}
            <path d="M0 8 Q75 34 150 10 Q225 34 300 10 Q375 34 450 10 Q525 34 600 8" stroke="#14532D" strokeWidth="11" strokeLinecap="round" fill="none" opacity="0.88" />
            <path d="M0 8 Q75 34 150 10 Q225 34 300 10 Q375 34 450 10 Q525 34 600 8" stroke="#166534" strokeWidth="6" strokeDasharray="3 5" strokeLinecap="round" fill="none" />
            <path d="M0 10 Q75 36 150 12 Q225 36 300 12 Q375 36 450 12 Q525 36 600 10" stroke="#D4AF37" strokeWidth="1.2" strokeOpacity="0.7" fill="none" />
            {/* Warm glowing bulbs */}
            {[45, 105, 195, 255, 345, 405, 495, 555].map((cx, i) => (
              <g key={cx}>
                <circle cx={cx} cy={i % 2 === 0 ? 22 : 18} r="11" fill="url(#xmasWarmBulb)" />
                <circle cx={cx} cy={i % 2 === 0 ? 22 : 18} r="2.8" fill="#FFFBEB" className={animated ? 'animate-pulse' : ''} />
              </g>
            ))}
            {/* Hanging Christmas Baubles */}
            {[75, 225, 375, 525].map((cx, i) => (
              <g
                key={`b-${cx}`}
                style={{
                  transformOrigin: `${cx}px 22px`,
                  animation: animated ? `sajavatSway ${3.2 + (i % 2) * 0.6}s ease-in-out infinite` : 'none'
                }}
              >
                <line x1={cx} y1="22" x2={cx} y2="33" stroke="#D4AF37" strokeWidth="1.2" />
                <rect x={cx - 3} y="32" width="6" height="3.5" rx="1" fill="#D4AF37" />
                <circle cx={cx} cy="44" r="9.5" fill={i % 2 === 0 ? 'url(#xmasBaubleRed)' : 'url(#xmasBaubleGold)'} stroke="#FDE68A" strokeWidth="0.7" />
                <ellipse cx={cx - 3} cy="40.5" rx="2.2" ry="1.3" transform={`rotate(-30 ${cx - 3} 40.5)`} fill="#FFFFFF" fillOpacity="0.55" />
              </g>
            ))}
          </svg>
        );
      }

      return (
        <svg viewBox="0 0 600 48" fill="none" className="w-full h-10 sm:h-12" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <radialGradient id="diwaliWarmGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
              <stop offset="35%" stopColor="#FBBF24" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d="M0 4 Q75 26 150 6 T300 6 T450 6 T600 4" stroke="#B68D40" strokeWidth="1.4" strokeOpacity="0.75" fill="none" />
          {[35, 85, 135, 185, 235, 285, 335, 385, 435, 485, 535, 575].map((cx, i) => {
            const cy = i % 2 === 0 ? 17 : 12;
            return (
              <g key={cx}>
                <line x1={cx} y1={cy - 4} x2={cx} y2={cy + 3} stroke="#B68D40" strokeWidth="1" />
                <circle cx={cx} cy={cy + 6} r="13" fill="url(#diwaliWarmGlow)" />
                <circle cx={cx} cy={cy + 6} r="3.2" fill="#FFFBEB" className={animated ? 'animate-pulse' : ''} />
              </g>
            );
          })}
        </svg>
      );

    case 'toran':
      return (
        <svg viewBox="0 0 600 54" fill="none" className="w-full h-11 sm:h-13" preserveAspectRatio="none" aria-hidden="true">
          {/* Mango leaf & marigold scalloped toran */}
          <path d="M0 3 Q75 28 150 4 Q225 28 300 4 Q375 28 450 4 Q525 28 600 3" stroke="#15803D" strokeWidth="3.5" fill="none" />
          {[30, 60, 90, 120, 180, 210, 240, 270, 330, 360, 390, 420, 480, 510, 540, 570].map((cx, i) => {
            const cy = i % 4 === 1 || i % 4 === 2 ? 15 : 10;
            return (
              <g key={cx} transform={`translate(${cx}, ${cy})`}>
                <path d="M-4 2 C-5 9 -2 13 0 15 C2 13 5 9 4 2 Z" fill="#166534" fillOpacity="0.85" />
                <circle r="6" fill={i % 2 === 0 ? '#F59E0B' : '#EA580C'} stroke="#FEF3C7" strokeWidth="0.9" />
                <circle r="2.5" fill="#FEF08A" />
              </g>
            );
          })}
          {/* Hanging brass bells at swag peaks */}
          {[75, 225, 375, 525].map((cx, i) => (
            <g
              key={`bell-${cx}`}
              style={{
                transformOrigin: `${cx}px 18px`,
                animation: animated ? `sajavatSway ${3 + (i % 2) * 0.5}s ease-in-out infinite` : 'none'
              }}
            >
              <line x1={cx} y1="18" x2={cx} y2="30" stroke="#D4AF37" strokeWidth="1.3" />
              <path d={`M${cx - 5} 30 H${cx + 5} L${cx + 7} 40 H${cx - 7} Z`} fill="#D4AF37" stroke="#FEF3C7" strokeWidth="0.7" />
              <circle cx={cx} cy="42" r="2" fill="#800020" />
            </g>
          ))}
        </svg>
      );

    case 'santa_hat_bell':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="xmasGoldBell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="40%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#855E14" />
            </linearGradient>
          </defs>
          <g
            style={{
              transformOrigin: '48px 14px',
              animation: animated ? 'sajavatSway 3.6s ease-in-out infinite' : 'none'
            }}
          >
            {/* Velvet crimson ribbon bow */}
            <path d="M48 22 C36 10 24 14 28 24 C32 28 42 26 48 22 Z" fill="#991B1B" stroke="#FCA5A5" strokeWidth="0.7" />
            <path d="M48 22 C60 10 72 14 68 24 C64 28 54 26 48 22 Z" fill="#991B1B" stroke="#FCA5A5" strokeWidth="0.7" />
            <circle cx="48" cy="22" r="4" fill="#7F1D1D" stroke="#D4AF37" strokeWidth="1" />
            {/* Engraved brass sleigh bell */}
            <path
              d="M32 42 C32 30 39 24 48 24 C57 24 64 30 64 42 L72 64 H24 L32 42 Z"
              fill="url(#xmasGoldBell)"
              stroke="#FFFBEB"
              strokeWidth="1.1"
            />
            <ellipse cx="48" cy="64" rx="24" ry="4.5" fill="#9A6F22" />
            <circle cx="48" cy="70" r="4.2" fill="#FDE68A" stroke="#78350F" strokeWidth="0.8" />
            {/* Holly sprig */}
            <path d="M24 30 C16 26 14 34 20 38 C26 36 28 32 24 30 Z" fill="#166534" />
            <circle cx="28" cy="30" r="2.6" fill="#B91C1C" />
            <circle cx="25" cy="34" r="2.2" fill="#991B1B" />
          </g>
        </svg>
      );

    case 'pine_holly':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M8 86 C22 60 44 40 76 26" stroke="#14532D" strokeWidth="4" strokeLinecap="round" />
          <path d="M16 78 L10 62 M24 70 L20 52 M34 60 L32 42 M46 50 L46 32 M58 40 L60 24" stroke="#166534" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M20 74 L38 74 M30 64 L48 63 M42 53 L60 51 M54 42 L70 39" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
          {/* Frosted highlights */}
          <path d="M26 68 L23 56 M48 48 L48 35" stroke="#DCFCE7" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
          {/* Glossy holly berries & gold bauble */}
          <circle cx="26" cy="70" r="4.5" fill="#991B1B" stroke="#FCA5A5" strokeWidth="0.6" />
          <circle cx="34" cy="74" r="4" fill="#B91C1C" />
          <circle cx="32" cy="65" r="3.5" fill="#7F1D1D" />
          <circle cx="48" cy="54" r="6" fill="#D4AF37" stroke="#FFFBEB" strokeWidth="0.9" />
        </svg>
      );

    case 'crescent_lantern':
      return (
        <svg viewBox="0 0 96 108" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="lanternGlow" cx="50%" cy="55%" r="45%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g
            style={{
              transformOrigin: '54px 4px',
              animation: animated ? 'sajavatSway 4s ease-in-out infinite' : 'none'
            }}
          >
            <line x1="54" y1="2" x2="54" y2="22" stroke="#D4AF37" strokeWidth="1.5" strokeDasharray="2 2" />
            <circle cx="54" cy="54" r="26" fill="url(#lanternGlow)" />
            <path d="M54 22 L65 32 V66 L54 78 L43 66 V32 L54 22 Z" fill="#6E1B2A" fillOpacity="0.75" stroke="#D4AF37" strokeWidth="1.8" />
            <path d="M47 36 H61 M47 62 H61" stroke="#D4AF37" strokeWidth="1.2" />
            <circle cx="54" cy="49" r="5.5" fill="#FEF3C7" className={animated ? 'animate-pulse' : ''} />
            <path d="M54 78 L54 88" stroke="#D4AF37" strokeWidth="1.5" />
            <circle cx="54" cy="90" r="2.5" fill="#D4AF37" />
          </g>
          {/* Crescent Moon */}
          <path
            d="M30 16 C21 19 16 27 16 36 C16 46 22 54 31 57 C20 57 11 48 11 36 C11 24 20 15 30 16 Z"
            fill="#D4AF37"
            stroke="#FEF3C7"
            strokeWidth="0.7"
          />
        </svg>
      );

    case 'rangoli':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <circle cx="48" cy="48" r="36" stroke="#D4AF37" strokeWidth="1.2" strokeDasharray="4 3" />
          <circle cx="48" cy="48" r="24" stroke="#800020" strokeWidth="1.5" fill="#D4AF37" fillOpacity="0.1" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path
              key={deg}
              d="M48 16 C53 26 53 34 48 42 C43 34 43 26 48 16 Z"
              fill={deg % 90 === 0 ? '#D4AF37' : '#800020'}
              fillOpacity="0.75"
              stroke="#FEF3C7"
              strokeWidth="0.6"
              transform={`rotate(${deg} 48 48)`}
            />
          ))}
          <circle cx="48" cy="48" r="7" fill="#D4AF37" stroke="#FFFBEB" strokeWidth="1" />
        </svg>
      );

    case 'tricolour_ribbon':
      return (
        <svg viewBox="0 0 600 14" fill="none" className="w-full h-3" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="600" height="4" fill="#FF9933" fillOpacity="0.9" />
          <rect x="0" y="4" width="600" height="4" fill="#FFFFFF" fillOpacity="0.95" />
          <rect x="0" y="8" width="600" height="4" fill="#138808" fillOpacity="0.9" />
          <line x1="0" y1="12.5" x2="600" y2="12.5" stroke="#D4AF37" strokeWidth="1" />
        </svg>
      );

    case 'kites':
      return (
        <svg viewBox="0 0 88 88" fill="none" className={className} aria-hidden="true">
          <g
            style={{
              transformOrigin: '44px 44px',
              animation: animated ? 'sajavatSway 3.5s ease-in-out infinite' : 'none'
            }}
          >
            <polygon points="44,10 70,34 44,62 18,34" fill={accentColor} stroke="#FEF3C7" strokeWidth="1.4" />
            <polygon points="44,10 70,34 44,34" fill={secondaryColor} fillOpacity="0.85" />
            <line x1="44" y1="10" x2="44" y2="62" stroke="#FEF3C7" strokeWidth="1.1" />
            <path d="M18 34 Q44 22 70 34" stroke="#FEF3C7" strokeWidth="1.1" fill="none" />
            <polygon points="44,62 50,70 38,70" fill={accentColor} />
            <path d="M44 70 C50 78 36 82 42 88" stroke="#D4AF37" strokeWidth="1.3" fill="none" />
          </g>
        </svg>
      );

    case 'peacock_flute':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <ellipse cx="58" cy="30" rx="16" ry="22" transform="rotate(24 58 30)" fill="#0F766E" stroke="#D4AF37" strokeWidth="1.2" />
          <ellipse cx="58" cy="30" rx="10" ry="14" transform="rotate(24 58 30)" fill="#1D4ED8" />
          <circle cx="58" cy="30" r="5" fill="#D4AF37" />
          <circle cx="58" cy="30" r="2.4" fill="#1E1B4B" />
          <line x1="14" y1="74" x2="82" y2="48" stroke="#D4AF37" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="14" y1="74" x2="82" y2="48" stroke="#FEF3C7" strokeWidth="1.2" strokeLinecap="round" />
          {[32, 42, 52, 62].map((x, i) => (
            <circle key={x} cx={x} cy={67 - i * 3.8} r="1.8" fill="#6E1B2A" />
          ))}
        </svg>
      );

    case 'kalash':
    case 'modak_lotus':
    case 'lotus_saffron':
      return (
        <svg viewBox="0 0 88 88" fill="none" className={className} aria-hidden="true">
          <path d="M44 16 C52 28 54 40 44 54 C34 40 36 28 44 16 Z" fill={accentColor} stroke="#FEF3C7" strokeWidth="1.2" />
          <path d="M24 30 C35 32 40 42 38 56 C28 52 22 40 24 30 Z" fill={secondaryColor} fillOpacity="0.88" stroke="#D4AF37" strokeWidth="1" />
          <path d="M64 30 C53 32 48 42 50 56 C60 52 66 40 64 30 Z" fill={secondaryColor} fillOpacity="0.88" stroke="#D4AF37" strokeWidth="1" />
          <path d="M24 62 Q44 68 64 62" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 88 88" fill="none" className={className} aria-hidden="true">
          <circle cx="44" cy="44" r="30" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="44" cy="44" r="20" stroke={secondaryColor} strokeOpacity="0.45" strokeWidth="1" />
          <path
            d="M44 14 L49 39 L74 44 L49 49 L44 74 L39 49 L14 44 L39 39 Z"
            fill={accentColor}
            fillOpacity="0.85"
            stroke="#FEF3C7"
            strokeWidth="1"
          />
          <circle cx="44" cy="44" r="4" fill="#FFFBEB" />
        </svg>
      );
  }
};

export const SnowflakeSvg: React.FC<{ sizePx: number; opacity?: number }> = ({ sizePx, opacity = 0.9 }) => (
  <svg width={sizePx} height={sizePx} viewBox="0 0 24 24" fill="none" style={{ opacity }} aria-hidden="true">
    <path
      d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M4.5 9.5L7 12L4.5 14.5M19.5 9.5L17 12L19.5 14.5"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);
