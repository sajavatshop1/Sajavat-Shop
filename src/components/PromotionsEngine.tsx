import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { X, Copy, Check, Sparkles, ArrowRight } from 'lucide-react';
import { BannerPlacement, PromoBanner, PromoPopup } from '../types';
import { useCart } from '../context/CartContext';
import {
  getVisitorId,
  hasTrackingConsent,
  recordLastClickedPromo,
  trackPromoEvent
} from '../utils/analytics';

interface PromotionsContextValue {
  banners: PromoBanner[];
  popups: PromoPopup[];
  notifyAddToCart: () => void;
}

const PromotionsContext = createContext<PromotionsContextValue>({
  banners: [],
  popups: [],
  notifyAddToCart: () => {}
});

interface PopupImpressionHistory {
  count: number;
  lastShownAt: number;
  dismissedAt?: number;
}

function getPopupHistory(popupId: string): PopupImpressionHistory {
  try {
    const raw = localStorage.getItem(`sajavat_popup_hist_${popupId}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { count: 0, lastShownAt: 0 };
}

function savePopupHistory(popupId: string, hist: PopupImpressionHistory) {
  try {
    localStorage.setItem(`sajavat_popup_hist_${popupId}`, JSON.stringify(hist));
  } catch {}
}

function wasShownThisSession(popupId: string): boolean {
  try {
    return sessionStorage.getItem(`sajavat_popup_session_${popupId}`) === '1';
  } catch {
    return false;
  }
}

function markShownThisSession(popupId: string) {
  try {
    sessionStorage.setItem(`sajavat_popup_session_${popupId}`, '1');
  } catch {}
}

interface PromotionsProviderProps {
  children: React.ReactNode;
  currentView: string;
  selectedCategory?: string;
  selectedProductId?: string;
  onNavigateUrl?: (url: string) => void;
}

export const PromotionsProvider: React.FC<PromotionsProviderProps> = ({
  children,
  currentView,
  selectedCategory,
  selectedProductId,
  onNavigateUrl
}) => {
  const { cart, customer, showToast } = useCart();
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [popups, setPopups] = useState<PromoPopup[]>([]);
  const [activePopup, setActivePopup] = useState<PromoPopup | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Behaviour signals
  const [timeOnSiteSec, setTimeOnSiteSec] = useState(0);
  const [maxScrollPct, setMaxScrollPct] = useState(0);
  const [exitIntentTriggered, setExitIntentTriggered] = useState(false);
  const [inactiveTriggered, setInactiveTriggered] = useState(false);
  const [pagesVisited, setPagesVisited] = useState(1);
  const [addedToCartInSession, setAddedToCartInSession] = useState(false);

  const lastActivityRef = useRef<number>(Date.now());
  const prevViewKeyRef = useRef<string>('');

  // Fetch active promotions once on mount (skip on /cms or /admin)
  useEffect(() => {
    if (currentView === 'cms' || currentView === 'admin') return;
    fetch('/api/promotions/active')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setBanners(Array.isArray(data.banners) ? data.banners : []);
          setPopups(Array.isArray(data.popups) ? data.popups : []);
        }
      })
      .catch(() => {});
  }, [currentView === 'cms' || currentView === 'admin']);

  // Track pages visited count
  useEffect(() => {
    const key = `${currentView}:${selectedCategory || ''}:${selectedProductId || ''}`;
    if (prevViewKeyRef.current && prevViewKeyRef.current !== key) {
      setPagesVisited((c) => c + 1);
    }
    prevViewKeyRef.current = key;
  }, [currentView, selectedCategory, selectedProductId]);

  // Time on site + inactivity timer
  useEffect(() => {
    if (currentView === 'cms' || currentView === 'admin') return;
    const interval = setInterval(() => {
      setTimeOnSiteSec((s) => s + 2);
      if (Date.now() - lastActivityRef.current >= 25_000) {
        setInactiveTriggered(true);
      }
    }, 2000);

    const resetActivity = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener('mousemove', resetActivity, { passive: true });
    window.addEventListener('keydown', resetActivity, { passive: true });
    window.addEventListener('touchstart', resetActivity, { passive: true });

    return () => {
      clearInterval(interval);
      window.removeEventListener('mousemove', resetActivity);
      window.removeEventListener('keydown', resetActivity);
      window.removeEventListener('touchstart', resetActivity);
    };
  }, [currentView]);

  // Scroll percentage & exit-intent listeners
  useEffect(() => {
    if (currentView === 'cms' || currentView === 'admin') return;
    const onScroll = () => {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.round((window.scrollY / docHeight) * 100));
      setMaxScrollPct((prev) => Math.max(prev, pct));
    };
    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 8) {
        setExitIntentTriggered(true);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [currentView]);

  const notifyAddToCart = useCallback(() => {
    setAddedToCartInSession(true);
  }, []);

  const isPopupFrequencyAllowed = useCallback((popup: PromoPopup): boolean => {
    if (popup.respectConsent && !hasTrackingConsent()) return false;
    const hist = getPopupHistory(popup.id);
    if (hist.count >= (popup.maxImpressionsPerVisitor || 3)) return false;

    if (popup.frequencyMode === 'once_per_session' && wasShownThisSession(popup.id)) {
      return false;
    }

    const minHours =
      popup.frequencyMode === 'daily'
        ? 24
        : popup.frequencyMode === 'weekly'
          ? 168
          : popup.minIntervalHours || 0;

    if (minHours > 0 && hist.lastShownAt > 0) {
      const elapsedHours = (Date.now() - hist.lastShownAt) / (1000 * 60 * 60);
      if (elapsedHours < minHours) return false;
    }
    return true;
  }, []);

  const doesPopupMatchTargeting = useCallback(
    (popup: PromoPopup): boolean => {
      const rules = popup.targetingRules || {};
      const { isNewVisitor } = getVisitorId();
      const checks: boolean[] = [];

      if (rules.visitorType === 'new') checks.push(isNewVisitor);
      if (rules.visitorType === 'returning') checks.push(!isNewVisitor || Boolean(customer));
      if (rules.firstTimeVisitOnly) checks.push(isNewVisitor);
      if (rules.returningCustomerOnly) checks.push(Boolean(customer));
      if (typeof rules.minTimeOnSiteSeconds === 'number' && rules.minTimeOnSiteSeconds > 0) {
        checks.push(timeOnSiteSec >= rules.minTimeOnSiteSeconds);
      }
      if (typeof rules.minScrollPercent === 'number' && rules.minScrollPercent > 0) {
        checks.push(maxScrollPct >= rules.minScrollPercent);
      }
      if (rules.exitIntent) checks.push(exitIntentTriggered);
      if (typeof rules.minPagesVisited === 'number' && rules.minPagesVisited > 1) {
        checks.push(pagesVisited >= rules.minPagesVisited);
      }
      if (rules.targetCategory) checks.push(selectedCategory === rules.targetCategory);
      if (rules.targetProductId) checks.push(selectedProductId === rules.targetProductId);
      if (rules.requireAddToCart) checks.push(addedToCartInSession || cart.length > 0);
      if (rules.requireCartAbandonment) {
        checks.push(cart.length > 0 && (exitIntentTriggered || inactiveTriggered));
      }

      // Campaign-type implicit triggers when no explicit rules override them
      if (popup.campaignType === 'exit_intent' && checks.length === 0) {
        checks.push(exitIntentTriggered);
      } else if (popup.campaignType === 'inactivity' && checks.length === 0) {
        checks.push(inactiveTriggered);
      } else if (popup.campaignType === 'cart_abandonment' && checks.length === 0) {
        checks.push(cart.length > 0 && (exitIntentTriggered || inactiveTriggered));
      }

      if (checks.length === 0) return true;
      return popup.targetingLogic === 'OR' ? checks.some(Boolean) : checks.every(Boolean);
    },
    [
      customer,
      timeOnSiteSec,
      maxScrollPct,
      exitIntentTriggered,
      inactiveTriggered,
      pagesVisited,
      selectedCategory,
      selectedProductId,
      addedToCartInSession,
      cart.length
    ]
  );

  // Evaluate popups (never show > 1 popup at a time)
  useEffect(() => {
    if (currentView === 'cms' || currentView === 'admin' || currentView === 'checkout') return;
    if (activePopup || popups.length === 0) return;

    const eligible = [...popups]
      .sort((a, b) => a.priority - b.priority)
      .find((p) => isPopupFrequencyAllowed(p) && doesPopupMatchTargeting(p));

    if (eligible) {
      setActivePopup(eligible);
      markShownThisSession(eligible.id);
      const prev = getPopupHistory(eligible.id);
      savePopupHistory(eligible.id, { ...prev, count: prev.count + 1, lastShownAt: Date.now() });
      trackPromoEvent({ campaignId: eligible.id, campaignKind: 'popup', eventType: 'impression' });
    }
  }, [
    currentView,
    popups,
    activePopup,
    isPopupFrequencyAllowed,
    doesPopupMatchTargeting
  ]);

  const handleDismiss = () => {
    if (!activePopup) return;
    trackPromoEvent({ campaignId: activePopup.id, campaignKind: 'popup', eventType: 'dismiss' });
    const prev = getPopupHistory(activePopup.id);
    savePopupHistory(activePopup.id, { ...prev, dismissedAt: Date.now() });
    setActivePopup(null);
  };

  const handleCtaClick = () => {
    if (!activePopup) return;
    trackPromoEvent({ campaignId: activePopup.id, campaignKind: 'popup', eventType: 'click' });
    recordLastClickedPromo(activePopup.id, 'popup');
    const url = activePopup.ctaUrl;
    setActivePopup(null);
    if (url && onNavigateUrl) {
      onNavigateUrl(url);
    }
  };

  const handleCopyCoupon = () => {
    if (!activePopup?.couponCode) return;
    navigator.clipboard?.writeText(activePopup.couponCode).catch(() => {});
    setCopiedCode(true);
    showToast(`Promo code ${activePopup.couponCode} copied!`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <PromotionsContext.Provider value={{ banners, popups, notifyAddToCart }}>
      {children}

      {activePopup && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={activePopup.heading}
        >
          <div className="relative w-full max-w-lg rounded-2xl overflow-hidden bg-white text-[#1A1614] shadow-2xl border border-[#E5DDD0]">
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close promotion"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1A1614] flex items-center justify-center shadow"
            >
              <X className="w-4 h-4" />
            </button>

            {activePopup.imageUrl && (
              <div className="w-full h-44 sm:h-52 overflow-hidden bg-[#FAF7F2]">
                <img
                  src={activePopup.imageUrl}
                  alt={activePopup.heading}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-7 space-y-4">
              {activePopup.offerBadge && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#800020]/10 text-[#800020] border border-[#800020]/20">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  {activePopup.offerBadge}
                </span>
              )}

              <h3 className="text-2xl font-serif font-semibold text-[#1A1614] leading-snug">
                {activePopup.heading}
              </h3>

              {activePopup.description && (
                <p className="text-sm text-[#5E5852] leading-relaxed">{activePopup.description}</p>
              )}

              {activePopup.couponCode && (
                <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FAF7F2] border border-dashed border-[#D4AF37]">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#5E5852] font-semibold">
                      Use Code at Checkout
                    </p>
                    <p className="text-base font-mono font-bold tracking-widest text-[#800020]">
                      {activePopup.couponCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCoupon}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5DDD0] text-xs font-medium hover:border-[#800020]"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                {activePopup.ctaText && (
                  <button
                    type="button"
                    onClick={handleCtaClick}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-sm font-medium transition-colors"
                  >
                    {activePopup.ctaText}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="px-4 py-3 rounded-xl border border-[#E5DDD0] text-xs font-medium text-[#5E5852] hover:text-[#1A1614]"
                >
                  No, thanks
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PromotionsContext.Provider>
  );
};

export const usePromotions = () => useContext(PromotionsContext);

function selectAbVariant(candidates: PromoBanner[]): PromoBanner | undefined {
  if (candidates.length === 0) return undefined;
  const top = candidates[0];
  if (!top.abGroupId) return top;

  const groupPeers = candidates.filter((b) => b.abGroupId === top.abGroupId);
  if (groupPeers.length <= 1) return top;

  const storageKey = `sajavat_ab_${top.abGroupId}`;
  try {
    const savedId = localStorage.getItem(storageKey);
    const saved = groupPeers.find((p) => p.id === savedId);
    if (saved) return saved;

    const split = Math.max(1, Math.min(99, Number(groupPeers[0].abTrafficSplit ?? 50)));
    const roll = Math.random() * 100;
    const chosen = roll < split ? groupPeers[0] : groupPeers[1];
    localStorage.setItem(storageKey, chosen.id);
    return chosen;
  } catch {
    return top;
  }
}

export interface BannerCreativeRendererProps {
  banner: Partial<PromoBanner>;
  viewportMode?: 'desktop' | 'tablet' | 'mobile';
  onCtaClick?: () => void;
  className?: string;
}

export const BannerCreativeRenderer: React.FC<BannerCreativeRendererProps> = ({
  banner,
  viewportMode,
  onCtaClick,
  className = ''
}) => {
  const isMobile = viewportMode
    ? viewportMode === 'mobile'
    : typeof window !== 'undefined' && window.innerWidth < 768;

  const imgSrc = isMobile
    ? banner.mobileImage || banner.desktopImage
    : banner.desktopImage || banner.mobileImage;

  const style = banner.styleConfig || {};
  const radiusClass =
    style.borderRadius === 'none'
      ? 'rounded-none'
      : style.borderRadius === 'lg'
        ? 'rounded-lg'
        : style.borderRadius === 'full'
          ? 'rounded-3xl'
          : 'rounded-2xl';

  const heightClass =
    style.bannerHeight === 'compact'
      ? 'min-h-[160px] sm:min-h-[190px]'
      : style.bannerHeight === 'tall'
        ? 'min-h-[280px] sm:min-h-[360px]'
        : style.bannerHeight === 'hero'
          ? 'min-h-[340px] sm:min-h-[440px]'
          : 'min-h-[210px] sm:min-h-[260px]';

  const objectPos =
    style.imagePosition === 'top'
      ? 'object-top'
      : style.imagePosition === 'bottom'
        ? 'object-bottom'
        : style.imagePosition === 'left'
          ? 'object-left'
          : style.imagePosition === 'right'
            ? 'object-right'
            : 'object-center';

  const vAlignClass =
    style.contentVerticalAlign === 'top'
      ? 'items-start'
      : style.contentVerticalAlign === 'bottom'
        ? 'items-end'
        : 'items-center';

  const hAlignClass =
    style.textAlign === 'center'
      ? 'justify-center text-center'
      : style.textAlign === 'right'
        ? 'justify-end text-right'
        : 'justify-start text-left';

  const headingClass =
    style.headingSize === 'sm'
      ? 'text-lg sm:text-xl'
      : style.headingSize === 'md'
        ? 'text-xl sm:text-2xl'
        : style.headingSize === 'xl'
          ? 'text-2xl sm:text-4xl md:text-5xl'
          : 'text-xl sm:text-3xl';

  const overlayColor = style.overlayColor || '#1A1614';
  const overlayOpacity = typeof style.overlayOpacity === 'number' ? style.overlayOpacity : 65;
  const textColor = style.textColor || (imgSrc ? '#FFFFFF' : '#1A1614');
  const ctaBg = style.ctaBgColor || '#800020';
  const ctaText = style.ctaTextColor || '#FFFFFF';

  const ctaBtn = banner.ctaText ? (
    <button
      type="button"
      onClick={onCtaClick}
      style={{ backgroundColor: ctaBg, color: ctaText }}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-opacity hover:opacity-90 shadow shrink-0 cursor-pointer"
    >
      {banner.ctaText}
      <ArrowRight className="w-3.5 h-3.5" />
    </button>
  ) : null;

  return (
    <div
      className={`relative overflow-hidden border border-[#E5DDD0] bg-[#FAF7F2] shadow-sm ${radiusClass} ${heightClass} ${
        style.bannerWidth === 'full' ? 'w-full' : ''
      } ${className}`}
    >
      {imgSrc && (
        <img
          src={imgSrc}
          alt={banner.altText || banner.title || 'Promotional banner'}
          className={`absolute inset-0 w-full h-full object-cover ${objectPos}`}
          loading="lazy"
        />
      )}

      {imgSrc && overlayOpacity > 0 && (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: overlayColor, opacity: overlayOpacity / 100 }}
        />
      )}

      <div
        className={`relative z-10 w-full h-full ${heightClass} flex ${vAlignClass} ${hAlignClass} p-5 sm:p-8`}
        style={{ color: textColor }}
      >
        <div
          className={`w-full ${
            style.ctaPosition === 'inline_right'
              ? 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'
              : 'max-w-2xl space-y-2'
          }`}
        >
          <div className={`space-y-2 ${style.textAlign === 'center' ? 'mx-auto' : ''}`}>
            {(style.badgeText || style.discountLabel) && (
              <div
                className={`flex flex-wrap gap-2 ${
                  style.textAlign === 'center'
                    ? 'justify-center'
                    : style.textAlign === 'right'
                      ? 'justify-end'
                      : 'justify-start'
                }`}
              >
                {style.badgeText && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#D4AF37] text-[#1A1614]">
                    {style.badgeText}
                  </span>
                )}
                {style.discountLabel && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#800020] text-white">
                    {style.discountLabel}
                  </span>
                )}
              </div>
            )}

            {banner.subtitle && (
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
                {banner.subtitle}
              </p>
            )}

            {banner.title && (
              <h3 className={`font-serif font-semibold leading-tight ${headingClass}`}>
                {banner.title}
              </h3>
            )}

            {banner.description && (
              <p className="text-xs sm:text-sm leading-relaxed opacity-90">{banner.description}</p>
            )}

            {style.ctaPosition !== 'inline_right' && style.ctaPosition !== 'bottom_right' && ctaBtn && (
              <div className="pt-2">{ctaBtn}</div>
            )}
          </div>

          {style.ctaPosition === 'inline_right' && ctaBtn}
        </div>

        {style.ctaPosition === 'bottom_right' && ctaBtn && (
          <div className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8">{ctaBtn}</div>
        )}
      </div>
    </div>
  );
};

interface PromoBannerSlotProps {
  placement: BannerPlacement;
  category?: string;
  onNavigateUrl?: (url: string) => void;
  className?: string;
}

export const PromoBannerSlot: React.FC<PromoBannerSlotProps> = ({
  placement,
  category,
  onNavigateUrl,
  className = ''
}) => {
  const { banners } = usePromotions();
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop'
  );

  useEffect(() => {
    const onResize = () => setViewportMode(window.innerWidth < 768 ? 'mobile' : 'desktop');
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const matching = banners
    .filter((b) => b.placement === placement)
    .filter((b) => !b.targetCategory || !category || b.targetCategory === category || category === 'all')
    .sort((a, b) => a.priority - b.priority);

  const banner = selectAbVariant(matching);

  useEffect(() => {
    if (banner) {
      trackPromoEvent({ campaignId: banner.id, campaignKind: 'banner', eventType: 'impression' });
    }
  }, [banner?.id]);

  if (!banner) return null;

  const handleBannerClick = () => {
    trackPromoEvent({ campaignId: banner.id, campaignKind: 'banner', eventType: 'click' });
    recordLastClickedPromo(banner.id, 'banner');
    if (banner.ctaUrl && onNavigateUrl) {
      onNavigateUrl(banner.ctaUrl);
    }
  };

  return (
    <BannerCreativeRenderer
      banner={banner}
      viewportMode={viewportMode}
      onCtaClick={handleBannerClick}
      className={banner.styleConfig?.bannerWidth === 'full' ? 'w-full' : className}
    />
  );
};
