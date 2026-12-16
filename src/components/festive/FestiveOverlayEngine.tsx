import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FestivePlacementSettings, FestiveThemeConfig, FestiveThemeRecord } from '../../types';
import { FestiveSvgMotif, SnowflakeSvg } from './FestiveArtwork';

interface FestiveContextValue {
  activeTheme: FestiveThemeRecord | null;
  festiveLogoUrl: string | null;
  festiveBannerUrl: string | null;
}

const FestiveContext = createContext<FestiveContextValue>({
  activeTheme: null,
  festiveLogoUrl: null,
  festiveBannerUrl: null
});

const EXCLUDED_VIEWS = new Set(['checkout', 'order-confirmation', 'cms', 'admin']);

export const FestiveProvider: React.FC<{
  currentView: string;
  children: React.ReactNode;
}> = ({ currentView, children }) => {
  const [activeTheme, setActiveTheme] = useState<FestiveThemeRecord | null>(null);

  useEffect(() => {
    fetch('/api/festive/active')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.activeTheme) {
          setActiveTheme(data.activeTheme);
        } else {
          setActiveTheme(null);
        }
      })
      .catch(() => {});
  }, [currentView === 'home']);

  const isExcluded = EXCLUDED_VIEWS.has(currentView);
  const exposedTheme = isExcluded ? null : activeTheme;

  return (
    <FestiveContext.Provider
      value={{
        activeTheme: exposedTheme,
        festiveLogoUrl: exposedTheme?.config?.customLogoUrl || null,
        festiveBannerUrl: exposedTheme?.config?.customBannerUrl || null
      }}
    >
      {children}
    </FestiveContext.Provider>
  );
};

export const useFestiveTheme = () => useContext(FestiveContext);

interface FestivePlacementLayerProps {
  placement: keyof FestivePlacementSettings;
  overrideTheme?: FestiveThemeRecord | null;
  forcePreviewMobile?: boolean;
  className?: string;
}

export const FestivePlacementLayer: React.FC<FestivePlacementLayerProps> = ({
  placement,
  overrideTheme,
  forcePreviewMobile,
  className = ''
}) => {
  const { activeTheme } = useFestiveTheme();
  const theme = overrideTheme !== undefined ? overrideTheme : activeTheme;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inViewport, setInViewport] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    forcePreviewMobile !== undefined
      ? forcePreviewMobile
      : typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    if (forcePreviewMobile !== undefined) {
      setIsMobile(forcePreviewMobile);
      return;
    }
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [forcePreviewMobile]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Pause animations when outside viewport for optimal Core Web Vitals & battery
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        setInViewport(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const cfg: FestiveThemeConfig | undefined = theme?.config;
  const isEnabled = Boolean(cfg && cfg.placements?.[placement]);

  const particles = useMemo(() => {
    if (!cfg || cfg.particleType === 'none' || !cfg.animationsEnabled || prefersReducedMotion) {
      return [];
    }
    const baseCount = Math.max(4, Math.round((cfg.particleDensity / 100) * 18));
    const count = isMobile ? Math.max(2, Math.round(baseCount * (cfg.mobileParticleScale || 0.45))) : baseCount;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: (i * 19 + 7) % 94,
      delaySec: ((i * 0.7) % 4).toFixed(2),
      durationSec: ((4.5 + (i % 4) * 1.1) / Math.max(0.5, cfg.animationSpeed || 1)).toFixed(2),
      sizePx: Math.round((6 + (i % 4) * 2.5) * (cfg.decorationSize || 1))
    }));
  }, [cfg, isMobile, prefersReducedMotion]);

  if (!isEnabled || !cfg) return null;

  const animated = cfg.animationsEnabled && !prefersReducedMotion && inViewport;
  const showCorners = !(isMobile && cfg.mobileHideCorners);
  const scale = cfg.decorationSize || 1;
  const opacity = cfg.opacity ?? 0.85;

  const topStripElements = cfg.elements.filter((e) => e.enabled && e.position === 'top-strip');
  const cornerElements = showCorners ? cfg.elements.filter((e) => e.enabled && e.position !== 'top-strip') : [];

  const showTopStrip = placement === 'header' || placement === 'navbar' || placement === 'hero';
  const showParticles =
    placement === 'hero' ||
    placement === 'banners' ||
    placement === 'productImages' ||
    placement === 'backgroundOverlay';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${
        placement === 'backgroundOverlay' ? 'fixed inset-0 z-[5]' : 'absolute inset-0 z-[15]'
      } ${className}`}
      style={{ opacity }}
    >
      {/* Top Strip Decorations (Lush Garland, Fairy Lights, Marigold Toran, Tricolour Ribbon) */}
      {showTopStrip &&
        topStripElements.map((el) => (
          <div key={el.id} className="absolute top-0 inset-x-0">
            <FestiveSvgMotif
              kind={el.kind}
              themeId={theme?.id}
              accentColor={cfg.accentColor}
              secondaryColor={cfg.secondaryColor}
              customImageUrl={el.customImageUrl}
              animated={animated}
            />
          </div>
        ))}

      {/* Corner Motifs (only on Hero, Banners, Section Corners, Footer — never overlapping product card badges/wishlist) */}
      {!['header', 'navbar', 'productImages', 'productListings'].includes(placement) &&
        cornerElements.map((el) => {
          const posClass =
            el.position === 'top-left'
              ? 'top-2 left-2 sm:top-3 sm:left-3'
              : el.position === 'top-right'
                ? 'top-2 right-2 sm:top-3 sm:right-3'
                : el.position === 'bottom-left'
                  ? 'bottom-2 left-2 sm:bottom-3 sm:left-3'
                  : el.position === 'bottom-right'
                    ? 'bottom-2 right-2 sm:bottom-3 sm:right-3'
                    : 'top-2 right-2';

          return (
            <div
              key={el.id}
              className={`absolute ${posClass} transition-transform`}
              style={{ transform: `scale(${scale})` }}
            >
              <FestiveSvgMotif
                kind={el.kind}
                themeId={theme?.id}
                accentColor={cfg.accentColor}
                secondaryColor={cfg.secondaryColor}
                customImageUrl={el.customImageUrl}
                animated={animated}
                className={
                  placement === 'productImages'
                    ? 'w-11 h-11 sm:w-14 sm:h-14 drop-shadow-md'
                    : 'w-16 h-16 sm:w-24 sm:h-24 drop-shadow-lg'
                }
              />
            </div>
          );
        })}

      {/* Holi Soft Watercolour Gulal Edge Blooms (Edges only, never over product center) */}
      {showParticles && cfg.particleType === 'gulal_edges' && (
        <>
          <div
            className="absolute -top-12 -left-12 w-48 h-48 rounded-full blur-3xl"
            style={{ backgroundColor: cfg.accentColor, opacity: 0.28 }}
          />
          <div
            className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full blur-3xl"
            style={{ backgroundColor: cfg.secondaryColor, opacity: 0.28 }}
          />
          <div
            className="absolute top-1/3 -right-14 w-36 h-36 rounded-full blur-3xl"
            style={{ backgroundColor: '#0EA5E9', opacity: 0.2 }}
          />
        </>
      )}

      {/* Falling / Floating Crystalline Snowflakes, Petals & Golden Sparkles */}
      {showParticles &&
        cfg.particleType !== 'gulal_edges' &&
        particles.map((pt) => {
          const isSnow = cfg.particleType === 'snowfall';
          const isPetal = cfg.particleType === 'petals_yellow' || cfg.particleType === 'petals_marigold';
          const color = cfg.particleType === 'petals_yellow'
            ? 'rgba(250,204,21,0.85)'
            : cfg.particleType === 'petals_marigold'
              ? 'rgba(249,115,22,0.85)'
              : 'rgba(212,175,55,0.85)';

          return (
            <span
              key={pt.id}
              className="absolute top-[-16px]"
              style={{
                left: `${pt.leftPct}%`,
                animationName: animated ? 'sajavatFestiveFall' : 'none',
                animationDuration: `${pt.durationSec}s`,
                animationDelay: `${pt.delaySec}s`,
                animationTimingFunction: 'ease-in-out',
                animationIterationCount: 'infinite'
              }}
            >
              {isSnow ? (
                <SnowflakeSvg sizePx={Math.max(11, Math.round(pt.sizePx * 1.4))} opacity={0.85} />
              ) : (
                <span
                  className="block"
                  style={{
                    width: `${pt.sizePx}px`,
                    height: isPetal ? `${Math.round(pt.sizePx * 0.6)}px` : `${pt.sizePx}px`,
                    borderRadius: isPetal ? '80% 20% 80% 20%' : '9999px',
                    background: isPetal
                      ? color
                      : `radial-gradient(circle, ${color} 0%, transparent 72%)`
                  }}
                />
              )}
            </span>
          );
        })}
    </div>
  );
};
