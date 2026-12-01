import React, { useState, useEffect, useMemo } from 'react';
import { Product, JournalArticle, SiteSettings, HeroSlide } from '../types';
import { useCart } from '../context/CartContext';
import { useScrollReveal, useScrollRevealAll } from '../hooks/useScrollReveal';

interface HomePageProps {
  products: Product[];
  journalArticles: JournalArticle[];
  setCurrentView: (view: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectArticle: (article: JournalArticle) => void;
  onSelectCategory: (category: string) => void;
  siteSettings?: SiteSettings;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  journalArticles,
  setCurrentView,
  onSelectProduct,
  onSelectArticle,
  onSelectCategory,
  siteSettings
}) => {
  const { addToCart, toggleWishlist, isWishlisted, showToast } = useCart();
  const [highlightTab, setHighlightTab] = useState<'all' | 'urlis' | 'aromatics' | 'pairs'>('all');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);

  const heroSlides: HeroSlide[] = useMemo(() => {
    const fallbackSlides: HeroSlide[] = [
      {
        id: 'slide-1',
        mediaType: 'image',
        mediaUrl:
          siteSettings?.heroImage ||
          'https://lh3.googleusercontent.com/aida-public/AB6AXuBMdGqTs8sIYaCbwDopmf31fHBsgPr8c1G59yDq68RsY96FN2KBGJHFTh-_MjF-q-wbNJ6jd6GrcJb_C_MDLONDbcXFq2fq4UNXEWsYZzBy_3CqkmhoiXaktJlof8y-EYiHth2oLamIIvsjVlPoFnNr6TpAhkIzGEAYOLqFDhNkcphMGn6ck0k6x_omVH3wk1zbeoAEcRPRwrKTmn-lutDS3lpehMqn7UBPHmuwfO323OrViLB4dPOjgA',
        eyebrow: 'Handcrafted Home & Festive Décor',
        heading: siteSettings?.heroHeading || 'Beautiful Home Décor & Festive Decorations',
        italicWord: siteSettings?.heroItalicWord || 'for Every Celebration',
        subtitle:
          siteSettings?.heroSubtitle ||
          'Handcrafted brass diyas, botanical soy and beeswax candles, marble platters, and festive accents crafted for modern Indian homes.',
        primaryBtnText: siteSettings?.heroPrimaryBtnText || 'Shop Now',
        primaryCategory: 'all',
        secondaryBtnText: siteSettings?.heroSecondaryBtnText || 'Explore Collections',
        secondaryCategory: 'diyas-candle-holders'
      },
      {
        id: 'slide-2',
        mediaType: 'image',
        mediaUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1920&q=80',
        eyebrow: 'Clean-Burning Botanicals',
        heading: 'Soy & Beeswax Candles',
        italicWord: 'for Quiet Evenings',
        subtitle:
          'Hand-poured with cotton wicks and notes of Mysore sandalwood, gulab, and night-blooming mogra.',
        primaryBtnText: 'Shop Candles',
        primaryCategory: 'candles-fragrance',
        secondaryBtnText: 'Explore All',
        secondaryCategory: 'all'
      },
      {
        id: 'slide-3',
        mediaType: 'image',
        mediaUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1920&q=80',
        eyebrow: 'Marble, Brass & Gifting',
        heading: 'Elevated Tableware &',
        italicWord: 'Celebration Gifts',
        subtitle:
          'Hand-beaten brass coasters, marble inlay platters, and curated celebration boxes delivered across India.',
        primaryBtnText: 'Explore Table Décor',
        primaryCategory: 'table-decor',
        secondaryBtnText: 'Shop Gift Boxes',
        secondaryCategory: 'gifts-hampers'
      }
    ];

    const baseSlides =
      siteSettings?.heroSlides && siteSettings.heroSlides.length > 0
        ? siteSettings.heroSlides
        : fallbackSlides;

    if (siteSettings?.heroVideoUrl && siteSettings.heroVideoUrl.trim()) {
      const hasVideo = baseSlides.some(
        (s) => s.mediaType === 'video' && s.mediaUrl === siteSettings.heroVideoUrl?.trim()
      );
      if (!hasVideo) {
        return [
          {
            id: 'hero-video-main',
            mediaType: 'video',
            mediaUrl: siteSettings.heroVideoUrl.trim(),
            posterUrl: siteSettings.heroImage || fallbackSlides[0].mediaUrl,
            eyebrow: 'Studio Film · Sajavat',
            heading: siteSettings.heroHeading || 'Beautiful Home Décor & Festive Decorations',
            italicWord: siteSettings.heroItalicWord || 'for Every Celebration',
            subtitle:
              siteSettings.heroSubtitle ||
              'Handcrafted brass diyas, botanical soy candles, and festive accents.',
            primaryBtnText: siteSettings.heroPrimaryBtnText || 'Shop Now',
            primaryCategory: 'all',
            secondaryBtnText: siteSettings.heroSecondaryBtnText || 'Explore Collections',
            secondaryCategory: 'diyas-candle-holders'
          },
          ...baseSlides
        ];
      }
    }
    return baseSlides;
  }, [siteSettings]);

  useEffect(() => {
    if (isHeroPaused || heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isHeroPaused, heroSlides.length]);

  const currentSlide = heroSlides[activeSlide % heroSlides.length] || heroSlides[0];

  // Scroll reveal hooks for smooth entrance across every section
  const pageRevealRef = useScrollRevealAll();
  const categoriesRef = useScrollReveal<HTMLDivElement>();
  const highlightsTitleRef = useScrollReveal<HTMLDivElement>();
  const highlightsGridRef = useScrollRevealAll();
  const spotlightRef = useScrollReveal<HTMLDivElement>();
  const bestsellersRef = useScrollReveal<HTMLDivElement>();
  const bestsellersGridRef = useScrollRevealAll();
  const reviewsRef = useScrollReveal<HTMLDivElement>();
  const galleryRef = useScrollReveal<HTMLDivElement>();

  // 6 Visual Category Items
  const categoryTiles = [
    {
      id: 'diyas-candle-holders',
      title: 'Diyas & Candle Holders',
      tagline: 'Brass Urlis & Lamps',
      startingPrice: 'From ₹1,450',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBzolsPoVtK5H-tHMBNVIZaSIUJCYumpMSgJ7znM3PqoZ1D26Su-yZ1fGlyOvG_BH8Fzczlv37DWTO0CBv2PkBt94ZTEZ6ychoOqVyPBh9rQbXMy5alC5i_SmfY21LXf6BMIR9zxuBkrPuAPJcmRMliRtc69YbbSoxVAQDGm-oXsoJEcE5J25BQl72mXe0WomisaGWav5mxiV-E_3mofXmk9liC-Ao14tlGb__uHKbyvGDdtAh4e7RXsA'
    },
    {
      id: 'candles-fragrance',
      title: 'Candles & Fragrance',
      tagline: 'Pure Soy & Botanicals',
      startingPrice: 'From ₹850',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCk2FtwBERJ_TTJwbrAthxz9620LyZXIMDjkGBMV7X5kt-eb0NyrZAPUDcFPjIzoWwEytXNwgS8VRHtn0dU0xh5ia_l4hnTgrz3doLVGijxH5dbXSQwV8sCyjPof1m4m44KZj0bQqpKudr5dzPQpA0p-hPfWkGmcha3MsvC3WEPPrbPOTIx1K8crVcg49AIs_YvypRmVggECp6_ZiUO-yhKFgUG9rQt_diJrsoLvjHiDGpGaMb1lgDK5g'
    },
    {
      id: 'festive-decorations',
      title: 'Festive Decorations',
      tagline: 'Torans & Temple Bells',
      startingPrice: 'From ₹1,200',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdspAPlGKfXMiYx7Lvtg-z52kAEpZ5ZfPaVJaM71VrvueiXtwaJJ313dp9vy6MDkvvsXxALkDNlLwSuYgRXUCBMrHxS4JBxvop1mr_StimkFNosXue0XfY-kUFMvEW02nStLWX0HaBlGL6WjT4jSdodzLWhpp5cQ2AdcskUYq_egh3lQDojosjhD7c6OSd14fC_O5fTweO0QTxj0aaw1cs5rOZl34CwCXyfe-oO3-AtKQeVvQXhe05zw'
    },
    {
      id: 'home-accents',
      title: 'Home Accents',
      tagline: 'Marble & Cast Bowls',
      startingPrice: 'From ₹1,850',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3DGFEy8B2zMTON6udDz_eWbVAECfncX4vFcYHr9SMdmxmx616QUOdy2lNe7vJ5KyGea87MWnskRm7EL1CdSANcq3Aixuyv4BD4XHRUNOd7dxnIAvmkSunhii_7bnAR6BSSs2heFphQ9NCO3VDxMoaP5Cxj688TnzXL3AJS01Vu9gCioP2nIGh1hlEkYNbg2Qru8rVIYmkSWfoz7g8Q48iem3nkU1g7ix3HCo-vDJ-z5o6Ps1jLyxCPQ'
    },
    {
      id: 'table-decor',
      title: 'Table Décor',
      tagline: 'Kansa & Fine Linens',
      startingPrice: 'From ₹950',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDFAjiQfxpGLeiZmRtQ6h96f-2Kuna2gFfqAJE9l193B4JIK8cJlD0yUVOL-dR4s1559H9JMzn3Tk7rLzSq6GoH1UMvNstozeZenjuNMLag1OnJnsHk1jzG82Vq1hy27cEiOv9Ye8KMTTTNCNceoBG9igh2vgffj1wx9xST9XXDGB5d6ZB3Kc7Kt0X2gdoXjNOqzhWOQi-QIQFxMy0AU13wKb1qA8jWt2AtnCfqFeXSDOm796O3mIkRdA'
    },
    {
      id: 'gifts-hampers',
      title: 'Gifts & Hampers',
      tagline: 'Curated Celebration Boxes',
      startingPrice: 'From ₹2,450',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDhyhhRJCMWHb79vVn2gwI6frIBoDevxMgt98uk_youc0LQDZlt6EtAGHbAUfA1PeIxG7lv6F-kCSo8JzpyPHpElO297eh-ftkEbo5S2gMPD4KLm8wJ68LtWdCQ4NGjygfhD7i0hpFMJPUglwfNVEI9PK8g8IGcjAlFa3ES7WX1Sbj_bLTx83iWkbkXoiJ2NUnJK-lPvkGweT3hMWW_HTwyv1UpqKiOd3gVhPGSE9NxxsW-QZ9j91lHrg'
    }
  ];

  // Highlights filtered by tab
  const highlightProducts = products.filter(p => {
    if (highlightTab === 'urlis') return p.id.includes('urli') || p.highlightCategory === 'urlis';
    if (highlightTab === 'aromatics') return p.category === 'candles-fragrance' || p.highlightCategory === 'aromatics';
    if (highlightTab === 'pairs') return p.highlightCategory === 'pairs' || p.name.includes('Pair') || p.name.includes('Set');
    return p.featured;
  }).slice(0, 6);

  // Customer Favorites / Bestsellers
  const customerFavorites = products.filter(p => p.bestseller || p.rating >= 4.8).slice(0, 4);

  // Handpicked products for "Shop The Look" spotlight
  const spotlightProducts = products.slice(0, 2);

  return (
    <div ref={pageRevealRef} className="flex flex-col w-full bg-[#FFFFFF]">

      {/* ─── 1. HERO CAROUSEL (IMAGE ANIMATION + VIDEO SUPPORT) ─── */}
      <section
        className="relative w-full min-h-[500px] lg:min-h-[600px] flex items-end lg:items-center overflow-hidden bg-[#1F1D1B]"
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
        aria-roledescription="carousel"
        aria-label="Featured Home Decor Collections"
      >
        {/* Background Slides (Image with Ken Burns slow-zoom OR Video) */}
        <div className="absolute inset-0 z-0">
          {heroSlides.map((slide, idx) => {
            const isActive = idx === activeSlide % heroSlides.length;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                {slide.mediaType === 'video' ? (
                  <video
                    src={slide.mediaUrl}
                    poster={slide.posterUrl || siteSettings?.heroImage}
                    autoPlay
                    muted={videoMuted}
                    loop
                    playsInline
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <img
                    alt={`${slide.heading} ${slide.italicWord || ''}`.trim()}
                    className={`w-full h-full object-cover object-center ${
                      isActive ? 'hero-slide-zoom' : ''
                    }`}
                    src={slide.mediaUrl}
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    decoding={idx === 0 ? 'sync' : 'async'}
                    width="1920"
                    height="720"
                  />
                )}
              </div>
            );
          })}
          <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#1F1D1B]/85 via-[#1F1D1B]/50 to-transparent" />
          <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#1F1D1B]/75 via-transparent to-transparent" />
        </div>

        {/* Active Slide Editorial Content */}
        <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 w-full">
          <div key={currentSlide.id} className="max-w-xl text-[#FFFFFF] hero-stagger">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.24em] text-[#EFEBE4] border-b border-[#C29B70] pb-1 mb-5">
              {currentSlide.eyebrow || 'Handcrafted Home & Festive Décor'}
            </span>

            {activeSlide === 0 ? (
              <h1 className="font-serif text-fluid-hero font-normal mb-4 text-[#FFFFFF] tracking-tight">
                {currentSlide.heading}{' '}
                {currentSlide.italicWord && (
                  <span className="italic font-light text-[#EFEBE4] block sm:inline">
                    {currentSlide.italicWord}
                  </span>
                )}
              </h1>
            ) : (
              <h2 className="font-serif text-fluid-hero font-normal mb-4 text-[#FFFFFF] tracking-tight">
                {currentSlide.heading}{' '}
                {currentSlide.italicWord && (
                  <span className="italic font-light text-[#EFEBE4] block sm:inline">
                    {currentSlide.italicWord}
                  </span>
                )}
              </h2>
            )}

            <p className="text-sm sm:text-base text-[#FAF8F5]/90 leading-relaxed mb-7 max-w-lg">
              {currentSlide.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectCategory(currentSlide.primaryCategory || 'all')}
                className="inline-flex justify-center items-center gap-2 px-8 py-3.5 bg-[#FFFFFF] text-[#1F1D1B] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#EFEBE4] transition-colors btn-press"
              >
                <span>{currentSlide.primaryBtnText || 'Shop Now'}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectCategory(currentSlide.secondaryCategory || 'diyas-candle-holders')}
                className="inline-flex justify-center items-center gap-2 px-8 py-3.5 bg-transparent text-[#FFFFFF] border border-[#FFFFFF]/80 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#FFFFFF] hover:text-[#1F1D1B] transition-colors btn-press"
              >
                <span>{currentSlide.secondaryBtnText || 'Explore Collections'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Minimalist Carousel Controls & Slide Indicators */}
        {heroSlides.length > 1 && (
          <div className="absolute bottom-5 inset-x-0 z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {heroSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${s.heading}`}
                  className={`h-0.5 transition-all duration-300 ${
                    idx === activeSlide % heroSlides.length
                      ? 'w-10 bg-[#FFFFFF]'
                      : 'w-5 bg-[#FFFFFF]/40 hover:bg-[#FFFFFF]/70'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {currentSlide.mediaType === 'video' && (
                <button
                  type="button"
                  onClick={() => setVideoMuted((m) => !m)}
                  aria-label={videoMuted ? 'Unmute header video' : 'Mute header video'}
                  className="w-8 h-8 border border-[#FFFFFF]/40 text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1F1D1B] flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {videoMuted ? 'volume_off' : 'volume_up'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsHeroPaused((p) => !p)}
                aria-label={isHeroPaused ? 'Play carousel' : 'Pause carousel'}
                className="w-8 h-8 border border-[#FFFFFF]/40 text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1F1D1B] flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {isHeroPaused ? 'play_arrow' : 'pause'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                aria-label="Previous slide"
                className="w-8 h-8 border border-[#FFFFFF]/40 text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1F1D1B] flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
                aria-label="Next slide"
                className="w-8 h-8 border border-[#FFFFFF]/40 text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1F1D1B] flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ─── 2. SHOP BY CATEGORY GRID (CASA DECOR LIFESTYLE TILES) ─── */}
      <section className="w-full bg-[#FAF8F5] border-b border-[#D8D1C7] py-10 sm:py-12" id="quick-categories">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9C6B3F] block mb-1">
                Curated Departments
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B]">
                Shop By Category
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="text-xs font-semibold text-[#1F1D1B] hover:text-[#9C6B3F] uppercase tracking-wider flex items-center gap-1 border-b border-[#1F1D1B] pb-0.5 transition-colors"
            >
              <span>View All</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>

          <div ref={categoriesRef} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 stagger-children reveal">
            {categoryTiles.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="group flex flex-col text-left bg-[#FFFFFF] border border-[#D8D1C7] hover:border-[#1F1D1B] transition-colors overflow-hidden cursor-pointer focus:outline-none"
              >
                <div className="relative w-full aspect-square bg-[#EFEBE4] overflow-hidden img-zoom">
                  <img
                    alt={cat.title}
                    src={cat.image}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    width="300"
                    height="300"
                  />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1F1D1B] group-hover:text-[#9C6B3F] transition-colors leading-snug">
                    {cat.title}
                  </span>
                  <span className="material-symbols-outlined text-[14px] text-[#5E5852] group-hover:translate-x-0.5 transition-transform">
                    chevron_right
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4. TRENDING & BESTSELLERS (TABBED E-COMMERCE GRID) ─── */}
      <section className="w-full py-14 bg-[#FFFFFF]" id="trending-products">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div
            ref={highlightsTitleRef as React.RefObject<HTMLDivElement>}
            className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 reveal"
          >
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1F1D1B] block mb-1">
                Curated Bestsellers
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#1F1D1B]">
                Trending Across India
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 mt-4 sm:mt-0 overflow-x-auto pb-1 scrollbar-none">
              {[
                { id: 'all', label: 'All Highlights' },
                { id: 'urlis', label: 'Brass Urlis' },
                { id: 'aromatics', label: 'Candles & Scents' },
                { id: 'pairs', label: 'Celebration Sets' }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHighlightTab(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap ${
                    highlightTab === tab.id
                      ? 'bg-[#1F1D1B] text-[#FAF8F5] '
                      : 'bg-[#FAF8F5] text-[#5E5852] hover:bg-[#EFEBE4]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Trending Product Grid (Casa Decor 4-Column Desktop Showcase) */}
          {highlightProducts.length === 0 ? (
            <div className="py-16 px-6 text-center bg-white rounded-sm border border-[#D8D1C7]">
              <span className="material-symbols-outlined text-4xl text-[#9C6B3F] mb-3 block">inventory_2</span>
              <h3 className="font-serif text-xl text-[#1F1D1B] mb-2">Catalog Coming Soon</h3>
              <p className="text-sm text-[#5E5852] max-w-md mx-auto">
                No products are published yet. Add pieces from the Admin Portal to showcase them here.
              </p>
            </div>
          ) : (
          <div ref={highlightsGridRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 stagger-children">
            {highlightProducts.map(p => (
              <div
                key={p.id}
                className="reveal group flex flex-col bg-white rounded-sm border border-[#D8D1C7] card-lift overflow-hidden"
              >
                {/* Product Image Box with Secondary Lifestyle Crossfade */}
                <div className="relative w-full aspect-[4/5] bg-[#EFEBE4] overflow-hidden img-zoom">
                  <img
                    alt={p.name}
                    src={p.images.main}
                    loading="lazy"
                    decoding="async"
                    onClick={() => onSelectProduct(p)}
                    className="primary-img w-full h-full object-cover cursor-pointer"
                    width="400"
                    height="500"
                  />
                  {p.images.lifestyle && p.images.lifestyle !== p.images.main && (
                    <img
                      alt={`${p.name} lifestyle view`}
                      src={p.images.lifestyle}
                      loading="lazy"
                      decoding="async"
                      onClick={() => onSelectProduct(p)}
                      className="secondary-img absolute inset-0 w-full h-full object-cover opacity-0 cursor-pointer pointer-events-none"
                      width="400"
                      height="500"
                    />
                  )}

                  {/* Discount / Bestseller Badge */}
                  <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {p.originalPrice && p.originalPrice > p.price && (
                      <span className="bg-[#1F1D1B] text-[#FAF8F5] text-[10px] font-bold px-2 py-0.5 rounded-xs tracking-wider uppercase ">
                        {Math.round((1 - p.price / p.originalPrice) * 100)}% OFF
                      </span>
                    )}
                    {p.bestseller && (
                      <span className="bg-[#FFFFFF] text-[#1A1A1A] text-[9px] font-bold px-1.5 py-0.5 rounded-xs tracking-wider uppercase ">
                        BESTSELLER
                      </span>
                    )}
                  </div>

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    aria-label="Save to Wishlist"
                    onClick={() => toggleWishlist(p.id)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-[#5E5852] hover:text-[#1F1D1B] transition-colors  btn-press"
                  >
                    <span
                      className={`material-symbols-outlined text-[17px] ${
                        isWishlisted(p.id) ? 'text-[#D45060]' : ''
                      }`}
                      style={isWishlisted(p.id) ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      favorite
                    </span>
                  </button>

                  {/* Quick Add Button (Desktop slide up + Mobile visible) */}
                  <div className="absolute inset-x-2 bottom-2 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 md:translate-y-2 md:group-hover:translate-y-0">
                    <button
                      type="button"
                      onClick={() => addToCart(p, 1)}
                      className="w-full py-2 bg-[#1F1D1B] hover:bg-[#383430] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider  transition-colors btn-press flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[15px]">shopping_bag</span>
                      <span>Quick Add</span>
                    </button>
                  </div>
                </div>

                {/* Product Meta */}
                <div className="p-3 sm:p-4 flex flex-col flex-1">
                  <div className="flex items-center justify-between text-[11px] text-[#5E5852] mb-1">
                    <span className="font-medium uppercase tracking-wider">{p.material}</span>
                    <span className="flex items-center text-[#9C6B3F] font-bold text-xs">
                      ★ {p.rating.toFixed(1)} <span className="text-[#5E5852] text-[10px] font-normal ml-0.5">({p.reviewsCount})</span>
                    </span>
                  </div>

                  <h3
                    onClick={() => onSelectProduct(p)}
                    className="font-serif text-sm sm:text-base text-[#1F1D1B] hover:text-[#1F1D1B] font-normal mb-2 line-clamp-1 cursor-pointer transition-colors"
                  >
                    {p.name}
                  </h3>

                  <div className="flex items-baseline gap-2 mt-auto pt-1">
                    <span className="text-base font-bold text-[#1F1D1B]">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                    {p.originalPrice && (
                      <span className="text-xs text-[#5E5852] line-through">
                        ₹{p.originalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          )}

          {/* View All Products CTA */}
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="inline-flex items-center gap-2 px-8 py-3 bg-white text-[#1F1D1B] border-2 border-[#1F1D1B] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#1F1D1B] hover:text-[#FAF8F5]  transition-all duration-300 btn-press"
            >
              <span>Explore All Products</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      {/* ─── 4. INSTAGRAM / #SAJAVATHOME GALLERY ─── */}
      <section className="w-full py-14 bg-[#FAF8F5] border-t border-[#D8D1C7]" ref={galleryRef as React.RefObject<HTMLElement>}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#9C6B3F] block mb-1">
                Community Spaces
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B]">
                Styled By You: #SajavatHome
              </h2>
            </div>
            <a
              href="https://www.instagram.com/sajavat.shop_/"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold uppercase tracking-wider text-[#1F1D1B] hover:text-[#9C6B3F] mt-2 sm:mt-0 inline-flex items-center gap-1"
            >
              <span>Follow @sajavat.shop_</span>
              <span className="material-symbols-outlined text-[14px]">open_in_new</span>
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 stagger-children">
            {[
              {
                img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAwqaCtGR5f2YGRZ0vFu29AI8sdvNknypepJqIDvsmW6kFGrXZ77COgEPFQgapONq6KWf5zNIubYRDzCOEhen7aOVw47TjjSJdtE77ugBGQcWbEYr11c4AUK5UJbt-ywkbYBCWgPnlIm42QPJ8yFRNbFeiQxinvll3eh5CmSTTptDuD08RzhCSn2NLKItYjsFaTox2O4fRFOn4I4Kqg5lPlTLaB0dBHhU2Z5U0nEW9yBMsu2ORspEQcZg',
                caption: 'Living room prayer corner with brass decor'
              },
              {
                img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCk2FtwBERJ_TTJwbrAthxz9620LyZXIMDjkGBMV7X5kt-eb0NyrZAPUDcFPjIzoWwEytXNwgS8VRHtn0dU0xh5ia_l4hnTgrz3doLVGijxH5dbXSQwV8sCyjPof1m4m44KZj0bQqpKudr5dzPQpA0p-hPfWkGmcha3MsvC3WEPPrbPOTIx1K8crVcg49AIs_YvypRmVggECp6_ZiUO-yhKFgUG9rQt_diJrsoLvjHiDGpGaMb1lgDK5g',
                caption: 'Evening dining table candle setup'
              },
              {
                img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA9UcSEuD48Y9w9lGq08c-I-a6dgIwcuLt6r6BBBknJxL6XqsF9KQ3O8ehPK4jEegBJFIvjEdbALqWr1ixK2s8hE6poicjWiqiyr2micZPTtSDrw_NK1HURWCDggR9eV0wmAguWqiCddcHEmhfMWUs1YptB-W5_D4uFohtHNErUxdC4KCip5KZ2u5ehlyDrMY7xr-FUkM8Uy_KHZ3p9Q3YWyK1w-V44ovBiEhTieK4hwoCw3bEP7OyW1Q',
                caption: 'Temple altar with Kashi brass diya pair'
              },
              {
                img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDhyhhRJCMWHb79vVn2gwI6frIBoDevxMgt98uk_youc0LQDZlt6EtAGHbAUfA1PeIxG7lv6F-kCSo8JzpyPHpElO297eh-ftkEbo5S2gMPD4KLm8wJ68LtWdCQ4NGjygfhD7i0hpFMJPUglwfNVEI9PK8g8IGcjAlFa3ES7WX1Sbj_bLTx83iWkbkXoiJ2NUnJK-lPvkGweT3hMWW_HTwyv1UpqKiOd3gVhPGSE9NxxsW-QZ9j91lHrg',
                caption: 'Signature celebration gift box'
              }
            ].map((item, i) => (
              <div
                key={i}
                className="reveal-scale group relative aspect-square overflow-hidden border border-[#D8D1C7] img-zoom cursor-pointer"
                onClick={() => onSelectCategory('all')}
              >
                <img
                  src={item.img}
                  alt={item.caption}
                  className="primary-img scroll-view-img w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-[#D8D1C7] flex flex-wrap items-center justify-center gap-6 text-xs uppercase tracking-[0.18em] text-[#5E5852]">
            <button type="button" onClick={() => setCurrentView('journal')} className="hover:text-[#1F1D1B] transition-colors">
              Read Styling Guides
            </button>
            <span>·</span>
            <button type="button" onClick={() => setCurrentView('care-guide')} className="hover:text-[#1F1D1B] transition-colors">
              Brass &amp; Candle Care
            </button>
            <span>·</span>
            <button type="button" onClick={() => setCurrentView('faqs')} className="hover:text-[#1F1D1B] transition-colors">
              FAQs
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
