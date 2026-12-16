import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { SiteSettings } from '../types';
import { FestivePlacementLayer, useFestiveTheme } from './festive/FestiveOverlayEngine';

interface HeaderProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onSelectCategory?: (category: string) => void;
  siteSettings?: SiteSettings;
}

export const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, onSelectCategory, siteSettings }) => {
  const { itemCount, wishlist, setIsCartOpen, setIsWishlistOpen, setIsOrderLookupOpen, setIsSearchOpen, customer } = useCart();
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [isNightMode, setIsNightMode] = useState(false);

  // Two-state Day/Night toggle synced with <meta name="color-scheme">, localStorage & storage events
  useEffect(() => {
    const syncRenderedScheme = () => {
      try {
        const stored = localStorage.getItem('color-scheme');
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const effectiveDark = stored === 'dark' || (stored !== 'light' && systemDark);
        setIsNightMode(effectiveDark);
        document.documentElement.setAttribute('data-theme', effectiveDark ? 'dark' : 'light');
        const meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) {
          meta.setAttribute('content', stored === 'light' || stored === 'dark' ? stored : 'light dark');
        }
      } catch {
        // ignore storage errors
      }
    };
    syncRenderedScheme();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', syncRenderedScheme);
    window.addEventListener('storage', syncRenderedScheme);
    return () => {
      mq.removeEventListener('change', syncRenderedScheme);
      window.removeEventListener('storage', syncRenderedScheme);
    };
  }, []);

  const toggleDayNight = () => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const targetScheme = isNightMode ? 'light' : 'dark';
    const matchesSystem = (targetScheme === 'dark') === systemDark;
    try {
      if (matchesSystem) {
        localStorage.removeItem('color-scheme');
      } else {
        localStorage.setItem('color-scheme', targetScheme);
      }
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', matchesSystem ? 'light dark' : targetScheme);
    }
    document.documentElement.setAttribute('data-theme', targetScheme);
    setIsNightMode(targetScheme === 'dark');
  };

  const announcementList = React.useMemo(() => {
    const custom = siteSettings?.announcementMessages?.filter(Boolean);
    if (custom && custom.length > 0) return custom;
    const primary =
      siteSettings?.announcementText ||
      'Handcrafted Home & Festive Décor · Free Shipping Across India Above ₹2,999';
    return [
      primary,
      'Pan-India Tracked Delivery · Dispatched in 24–48 Hours',
      '7-Day Transit Damage Protection on Every Order'
    ];
  }, [siteSettings?.announcementMessages, siteSettings?.announcementText]);

  useEffect(() => {
    if (announcementList.length <= 1) return;
    const timer = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcementList.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [announcementList.length]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShopMenuOpen(false);
  }, [currentView]);

  const categories = [
    { id: 'all', label: 'All Collections', icon: 'apps', desc: 'Browse everything' },
    { id: 'diyas-candle-holders', label: 'Diyas & Candle Holders', icon: 'local_fire_department', desc: 'Brass, bronze & clay' },
    { id: 'candles-fragrance', label: 'Candles & Fragrance', icon: 'spa', desc: 'Pure soy & botanicals' },
    { id: 'festive-decorations', label: 'Festive Decorations', icon: 'auto_awesome', desc: 'Torans, bells & garlands' },
    { id: 'home-accents', label: 'Home Accents', icon: 'home', desc: 'Urlis, bowls & sculpture' },
    { id: 'table-decor', label: 'Table Décor', icon: 'restaurant', desc: 'Kansa & linen' },
    { id: 'gifts-hampers', label: 'Gifts & Hampers', icon: 'redeem', desc: 'Curated celebration boxes' },
  ];

  const handleCategoryClick = (catId: string) => {
    if (onSelectCategory) {
      onSelectCategory(catId);
    } else {
      setCurrentView('shop');
    }
    setShopMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const { festiveLogoUrl } = useFestiveTheme();
  const baseLogoUrl = (!siteSettings?.logoUrl || siteSettings.logoUrl === '/Sajavat.svg') ? '/logo.png' : siteSettings.logoUrl;
  const logoUrl = festiveLogoUrl || baseLogoUrl;

  return (
    <>
      {/* ── Top Rotating Announcement Bar ── */}
      {siteSettings?.announcementEnabled !== false && (
        <div
          className="w-full py-2 px-4 text-center text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] flex items-center justify-center gap-3 border-b border-[#B68D40]/30"
          style={{
            backgroundColor: siteSettings?.announcementBg && siteSettings.announcementBg !== '#1F1D1B' ? siteSettings.announcementBg : '#6E1B2A',
            color: siteSettings?.announcementTextColor || '#FAF7F2'
          }}
        >
          {announcementList.length > 1 && (
            <button
              type="button"
              onClick={() => setAnnouncementIdx((prev) => (prev - 1 + announcementList.length) % announcementList.length)}
              aria-label="Previous announcement"
              className="opacity-70 hover:opacity-100 transition-opacity px-1"
            >
              ‹
            </button>
          )}
          <span key={announcementIdx} className="animate-fadeIn">
            {announcementList[announcementIdx % announcementList.length]}
          </span>
          {announcementList.length > 1 && (
            <button
              type="button"
              onClick={() => setAnnouncementIdx((prev) => (prev + 1) % announcementList.length)}
              aria-label="Next announcement"
              className="opacity-70 hover:opacity-100 transition-opacity px-1"
            >
              ›
            </button>
          )}
        </div>
      )}

      {/* ── Main Sticky Header ── */}
      <header
        className={`relative sticky top-0 z-40 backdrop-blur-md border-b transition-all duration-300 ${
          isNightMode
            ? 'bg-[#11100F]/95 border-[#332E29] text-[#F4F1EC]'
            : 'bg-[#FFFDF9]/95 border-[#E5DDD0] text-[#1F1D1B]'
        } ${
          scrolled ? 'shadow-[0_2px_20px_-4px_rgba(110,27,42,0.08)]' : ''
        }`}
      >
        <FestivePlacementLayer placement="header" />
        <FestivePlacementLayer placement="navbar" />
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Mobile hamburger */}
          <button
            type="button"
            className={`md:hidden tap-target p-2 transition-colors ${
              isNightMode ? 'text-[#F4F1EC] hover:text-[#D8B992]' : 'text-[#1F1D1B] hover:text-[#1F1D1B]'
            }`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <span className={`material-symbols-outlined text-[24px] transition-transform duration-300 ${mobileMenuOpen ? 'rotate-90' : ''}`}>
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>

          {/* Logo */}
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="flex items-center text-left group py-1 btn-press"
            aria-label="Sajavat Home"
          >
            <img
              src={logoUrl}
              alt="Sajavat — Decore For Every Celebration"
              style={{
                height: `${
                  scrolled
                    ? Math.round(Math.max(28, Math.min(110, Number(siteSettings?.logoHeightPx || 56))) * 0.85)
                    : Math.max(28, Math.min(110, Number(siteSettings?.logoHeightPx || 56)))
                }px`
              }}
              className="object-contain w-auto max-w-[220px] sm:max-w-[320px] transition-all duration-300"
            />
          </button>

          {/* ── Center Navigation ── */}
          <nav
            className={`hidden md:flex items-center space-x-7 text-xs font-medium tracking-[0.14em] uppercase ${
              isNightMode ? 'text-[#F4F1EC]' : 'text-[#1F1D1B]'
            }`}
          >
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className={`relative pb-0.5 transition-colors duration-200 underline-draw ${
                currentView === 'home'
                  ? isNightMode ? 'text-[#F4F1EC] font-semibold' : 'text-[#1F1D1B] font-semibold'
                  : isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
              }`}
            >
              Home
            </button>

            {/* ── Shop & Collections Mega-Menu ── */}
            <div
              className="relative py-2"
              onMouseEnter={() => setShopMenuOpen(true)}
              onMouseLeave={() => setShopMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => { setCurrentView('shop'); setShopMenuOpen(false); }}
                className={`flex items-center gap-0.5 transition-colors duration-200 ${
                  currentView === 'shop'
                    ? isNightMode ? 'text-[#F4F1EC] font-semibold' : 'text-[#1F1D1B] font-semibold'
                    : isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
                }`}
              >
                Shop &amp; Collections
                <span className={`material-symbols-outlined text-[14px] transition-transform duration-300 ${shopMenuOpen ? 'rotate-180' : ''}`}>
                  expand_more
                </span>
              </button>

              {/* Mega-Menu panel */}
              <div
                className={`absolute left-1/2 -translate-x-1/2 top-full w-[640px] bg-white  border border-[#D8D1C7] z-50 transition-all duration-200 ${
                  shopMenuOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
                }`}
              >
                <div className="grid grid-cols-5">
                  {/* Left: Category list — 3 cols */}
                  <div className="col-span-3 p-5 border-r border-[#D8D1C7]">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#1F1D1B] mb-3">
                      Browse Categories
                    </p>
                    <div className="grid grid-cols-1 gap-0.5">
                      {categories.map((cat, idx) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryClick(cat.id)}
                          className="group/item w-full text-left px-3 py-2.5 text-[11px] text-[#1F1D1B] hover:bg-[#EFEBE4] hover:text-[#1F1D1B] transition-colors tracking-[0.08em] flex items-center gap-3 rounded-sm"
                          style={{ transitionDelay: shopMenuOpen ? `${idx * 18}ms` : '0ms' }}
                        >
                          <span className="material-symbols-outlined text-[16px] text-[#1F1D1B]/60 group-hover/item:text-[#1F1D1B] transition-colors shrink-0">
                            {cat.icon}
                          </span>
                          <span className="flex flex-col">
                            <span className="font-semibold uppercase">{cat.label}</span>
                            <span className="text-[10px] text-[#5E5852] tracking-normal normal-case font-normal">{cat.desc}</span>
                          </span>
                          <span className="material-symbols-outlined text-[13px] ml-auto opacity-0 group-hover/item:opacity-50 transition-all -translate-x-1 group-hover/item:translate-x-0">
                            chevron_right
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right: Trust panel — 2 cols */}
                  <div className="col-span-2 p-5 bg-[#FAF8F5] flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#1F1D1B] mb-3">
                        Why Choose Sajavat
                      </p>
                      <div className="space-y-3">
                        {[
                          { icon: 'verified', text: 'Every piece is hand-inspected before dispatch' },
                          { icon: 'verified_user', text: 'SSL-encrypted checkout, always' },
                          { icon: 'handshake', text: 'Artisanal heirloom craft & transit insurance' },
                          { icon: 'local_shipping', text: 'Free insured shipping over ₹2,999' },
                          { icon: 'workspace_premium', text: '100% genuine pure brass & kansa' },
                        ].map((item, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-[15px] text-[#2D7A2D] shrink-0 mt-0.5">{item.icon}</span>
                            <p className="text-[10px] text-[#5E5852] leading-relaxed tracking-normal normal-case font-normal">{item.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#E5DDD0]">
                      <p className="text-[10px] text-[#5E5852] mb-2 tracking-normal normal-case font-normal">Prepaid Store · Accepted Payments</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {['UPI', 'Visa', 'MC', 'NetBanking'].map(m => (
                          <span key={m} className="text-[9px] font-bold bg-white border border-[#E5DDD0] text-[#6E1B2A] px-2 py-0.5 rounded-sm">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('our-story')}
              className={`relative pb-0.5 transition-colors duration-200 underline-draw ${
                currentView === 'about' || currentView === 'our-story'
                  ? isNightMode ? 'text-[#F4F1EC] font-semibold' : 'text-[#1F1D1B] font-semibold'
                  : isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
              }`}
            >
              Our Story
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('journal')}
              className={`relative pb-0.5 transition-colors duration-200 underline-draw ${
                currentView === 'journal'
                  ? isNightMode ? 'text-[#F4F1EC] font-semibold' : 'text-[#1F1D1B] font-semibold'
                  : isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
              }`}
            >
              The Journal
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('contact')}
              className={`relative pb-0.5 transition-colors duration-200 underline-draw ${
                currentView === 'contact' || currentView === 'customer-care'
                  ? isNightMode ? 'text-[#F4F1EC] font-semibold' : 'text-[#1F1D1B] font-semibold'
                  : isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Right Utility Icons */}
          <div className={`flex items-center space-x-2 sm:space-x-3 ${isNightMode ? 'text-[#F4F1EC]' : 'text-[#1F1D1B]'}`}>
            <button
              type="button"
              aria-label={isNightMode ? 'Switch to day mode' : 'Switch to night mode'}
              title={isNightMode ? 'Day Mode' : 'Night Mode'}
              onClick={toggleDayNight}
              className="tap-target hover:text-[#9C6B3F] transition-colors p-1.5 flex items-center btn-press"
            >
              <span className="material-symbols-outlined text-[21px]">
                {isNightMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <button
              type="button"
              aria-label="Search Catalogue"
              onClick={() => setIsSearchOpen(true)}
              className={`tap-target transition-colors p-1.5 flex items-center btn-press ${
                isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">search</span>
            </button>

            <button
              type="button"
              aria-label="Wishlist"
              onClick={() => setIsWishlistOpen(true)}
              className={`tap-target relative transition-colors p-1.5 flex items-center btn-press ${
                isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">favorite</span>
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#EFEBE4] text-[#1F1D1B] text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-scaleIn">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label={customer ? `Patron Account: ${customer.name}` : 'Sign in with Google'}
              onClick={() => setIsOrderLookupOpen(true)}
              className={`tap-target transition-colors p-1.5 hidden sm:flex items-center gap-1.5 btn-press ${
                isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
              }`}
              title={customer ? `Signed in as ${customer.name}` : 'Patron Account & Google Sign-In'}
            >
              <div className="relative flex items-center">
                {customer?.avatar ? (
                  <img
                    src={customer.avatar}
                    alt={customer.name}
                    className="w-6 h-6 rounded-full object-cover border border-[#9C6B3F]"
                  />
                ) : (
                  <span className="material-symbols-outlined text-[22px]">person</span>
                )}
                {customer && (
                  <span className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ${isNightMode ? 'ring-[#11100F]' : 'ring-white'}`} />
                )}
              </div>
              {customer && (
                <span className={`text-[11px] font-medium max-w-[70px] truncate hidden md:inline ${isNightMode ? 'text-[#F4F1EC]' : 'text-[#1F1D1B]'}`}>
                  {customer.name.split(' ')[0]}
                </span>
              )}
            </button>


            <button
              type="button"
              aria-label="Shopping Bag"
              onClick={() => setIsCartOpen(true)}
              className={`tap-target relative transition-colors p-1.5 flex items-center btn-press ${
                isNightMode ? 'hover:text-[#D8B992]' : 'hover:text-[#1F1D1B]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
              {itemCount > 0 && (
                <span
                  className={`absolute -top-0.5 -right-0.5 text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-scaleIn ${
                    isNightMode ? 'bg-[#C29B70] text-[#11100F]' : 'bg-[#1F1D1B] text-white'
                  }`}
                >
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile Navigation Drawer ── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-out ${
            mobileMenuOpen ? 'max-h-[700px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="bg-white border-b border-[#D8D1C7] px-5 py-4 flex flex-col space-y-0.5 uppercase text-xs tracking-wider">
            <button
              type="button"
              className="tap-target text-left py-2.5 font-semibold text-[#1F1D1B] flex items-center gap-2"
              onClick={() => { setCurrentView('home'); setMobileMenuOpen(false); }}
            >
              <span className="material-symbols-outlined text-[16px]">home</span>
              Home
            </button>

            {/* Mobile Category Grid */}
            <div className="border-t border-[#D8D1C7] pt-3 pb-2">
              <span className="text-[10px] text-[#5E5852] font-semibold tracking-widest block mb-2.5">
                Shop &amp; Collections
              </span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    className="tap-target text-left py-1.5 text-xs text-[#1F1D1B] hover:text-[#1F1D1B] transition-colors flex items-center gap-1.5"
                    onClick={() => handleCategoryClick(cat.id)}
                  >
                    <span className="material-symbols-outlined text-[13px] text-[#1F1D1B]/60">{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Trust Badges */}
            <div className="border-t border-[#D8D1C7] pt-3 pb-2 grid grid-cols-2 gap-2">
              {[
                { icon: 'verified_user', text: 'Secure Checkout' },
                { icon: 'inventory_2', text: 'Insured Transit' },
                { icon: 'local_shipping', text: 'Free Ship ₹2999+' },
                { icon: 'workspace_premium', text: '100% Genuine' },
              ].map((b, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[#5E5852] normal-case font-normal">
                  <span className="material-symbols-outlined text-[13px] text-[#2D7A2D]">{b.icon}</span>
                  <span className="text-[10px]">{b.text}</span>
                </div>
              ))}
            </div>

            {[
              { label: 'Our Story', view: 'about', icon: 'auto_stories' },
              { label: 'The Journal', view: 'journal', icon: 'article' },
              { label: customer ? `My Orders (${customer.name.split(' ')[0]})` : 'Sign in with Google', view: null as string | null, icon: 'account_circle', action: () => setIsOrderLookupOpen(true) },
              { label: 'Customer Care', view: 'contact', icon: 'headset_mic', action: null as (() => void) | null },
            ].map(item => (
              <button
                key={item.label}
                type="button"
                className="tap-target text-left py-2.5 border-t border-[#D8D1C7] flex items-center gap-2 text-[#1F1D1B] hover:text-[#1F1D1B] transition-colors"
                onClick={() => {
                  if (item.action) item.action();
                  else if (item.view) setCurrentView(item.view);
                  setMobileMenuOpen(false);
                }}
              >
                <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>
    </>
  );
};
