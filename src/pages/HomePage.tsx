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

      {/* ─── 5. "SHOP THE LOOK" / STYLED ROOM SPOTLIGHT (E-COMMERCE FEATURE) ─── */}
      <section className="w-full py-16 bg-[#EFEBE4]/50 border-y border-[#D8D1C7]" id="shop-the-look">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={spotlightRef as React.RefObject<HTMLDivElement>}
            className="bg-white border border-[#D8D1C7] rounded-sm overflow-hidden  reveal"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left: Lifestyle ambient room image */}
              <div className="lg:col-span-7 relative min-h-[320px] lg:min-h-[460px] img-zoom">
                <img
                  alt="Atmospheric Festive Living Room Setup with Brass Urli and Botanical Candles"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtYA3A7Lqt0hkhmmHylodjUsCEv6IpJyno-XXYWC2Jl9X3PQM7F6nY8cmETlyEGLMIWKP7E24S0m1KldHuv9hGE6_v53EwPyLtWE7akgEMO75QpxN8p_DSnmMfcTIfDsHbttAlltDwwjuPu5KKY1FAAh4oW-eIWpSjwXv628dkhR5NiYKyc4FOWx8k-nysCXv9NVHO3OvyJJd_gbrWSbi7xsrZyIpJcNUkpGyY0CN6Nh3LzmwApXYHUQ"
                  width="800"
                  height="460"
                />
                <div className="absolute top-4 left-4 bg-black/70 text-[#FAF8F5] text-[10px] uppercase tracking-[0.2em] font-semibold px-3 py-1 rounded backdrop-blur-xs">
                  ✦ Shop The Look
                </div>
              </div>

              {/* Right: Direct 1-Click Product Purchases */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-[#FFFFFF]">
                <div>
                  <span className="text-[11px] font-semibold text-[#1F1D1B] uppercase tracking-[0.25em] block mb-1">
                    Curated Styling
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-2">
                    The Grand Festive Foyer
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5E5852] mb-6">
                    Hand-beaten brassware paired with pure Mysore botanical wax to create a divine welcome.
                  </p>

                  {/* Product Cards to add directly */}
                  <div className="space-y-3 mb-6">
                    {spotlightProducts.map(p => (
                      <div
                        key={p.id}
                        className="flex items-center gap-3 p-2.5 bg-white border border-[#D8D1C7] rounded "
                      >
                        <img
                          src={p.images.main}
                          alt={p.name}
                          className="w-14 h-14 object-cover rounded cursor-pointer"
                          onClick={() => onSelectProduct(p)}
                        />
                        <div className="flex-1 min-w-0">
                          <h4
                            onClick={() => onSelectProduct(p)}
                            className="font-serif text-xs sm:text-sm text-[#1F1D1B] hover:text-[#1F1D1B] truncate cursor-pointer"
                          >
                            {p.name}
                          </h4>
                          <span className="text-xs font-bold text-[#1F1D1B] block">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(p, 1)}
                          className="px-3 py-1.5 bg-[#1F1D1B] hover:bg-[#383430] text-white text-[11px] font-semibold uppercase tracking-wider rounded btn-press shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#D8D1C7] flex items-center justify-between">
                  <span className="text-xs text-[#5E5852]">Curated Festive Duo</span>
                  <button
                    type="button"
                    onClick={() => {
                      spotlightProducts.forEach(p => addToCart(p, 1));
                      showToast('Complete Festive Foyer Set added to your bag!');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1F1D1B] hover:text-[#383430] btn-press"
                  >
                    <span>Add Set To Bag</span>
                    <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6. VISUAL CATEGORY SHOWCASE (CARDS WITH ZERO TEXT FLUFF) ─── */}
      <section className="w-full py-16 bg-[#FFFFFF]" ref={categoriesRef as React.RefObject<HTMLElement>}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1F1D1B] block mb-1">
              Explore The House of Sajavat
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#1F1D1B]">
              Collections of Distinction
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 stagger-children">
            {categoryTiles.map(tile => (
              <div
                key={tile.id}
                onClick={() => onSelectCategory(tile.id)}
                className="reveal group relative aspect-[4/5] overflow-hidden rounded-sm border border-[#D8D1C7] cursor-pointer card-lift"
              >
                <img
                  alt={tile.title}
                  src={tile.image}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover scroll-view-img group-hover:scale-108 transition-transform duration-700"
                  width="480"
                  height="600"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute inset-0 bg-[#1F1D1B]/0 group-hover:bg-[#1F1D1B]/15 transition-colors duration-300" />

                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#C29B70] block mb-0.5">
                    {tile.startingPrice}
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl font-normal text-white group-hover:text-[#C29B70] transition-colors mb-1">
                    {tile.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-white/90 group-hover:text-[#C29B70] transition-colors">
                    <span>Shop Now</span>
                    <span className="material-symbols-outlined text-[14px] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 7. AEO MATERIAL & BUYING COMPARISON GUIDE ─── */}
      <section className="w-full py-16 bg-[#FAF8F5] border-y border-[#D8D1C7]" ref={reviewsRef as React.RefObject<HTMLElement>}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1F1D1B] block mb-1">
              Material &amp; Buying Guide
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B]">
              How to Choose Quality Home Décor &amp; Festive Pieces
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5852] mt-2">
              Understanding materials helps you invest in decorative items that last across seasons. Here is how Sajavat’s core materials compare.
            </p>
          </div>

          <div className="overflow-x-auto bg-white border border-[#D8D1C7] rounded-sm reveal">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#D8D1C7] bg-[#FFFFFF]">
                  <th className="py-3.5 px-4 font-serif text-[#1F1D1B] font-semibold">Feature</th>
                  <th className="py-3.5 px-4 font-serif text-[#1F1D1B] font-semibold">Handcrafted Solid Brass</th>
                  <th className="py-3.5 px-4 font-serif text-[#1F1D1B] font-semibold">Soy &amp; Beeswax Candles</th>
                  <th className="py-3.5 px-4 font-serif text-[#1F1D1B] font-semibold">Marble &amp; Brass Inlay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D7C3]/70 text-[#5E5852]">
                <tr>
                  <td className="py-3 px-4 font-medium text-[#1F1D1B]">Best Used For</td>
                  <td className="py-3 px-4">Puja rooms, Diwali diyas, door bells &amp; coasters</td>
                  <td className="py-3 px-4">Living rooms, dining tables &amp; evening relaxation</td>
                  <td className="py-3 px-4">Coffee table centrepieces &amp; festive serving</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-[#1F1D1B]">Care &amp; Longevity</td>
                  <td className="py-3 px-4">Polishes easily with tamarind or Pitambari; lasts decades</td>
                  <td className="py-3 px-4">Clean-burning with cotton wicks; minimal soot</td>
                  <td className="py-3 px-4">Wipe with damp soft cloth; seal-friendly</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-[#1F1D1B]">Gifting Appeal</td>
                  <td className="py-3 px-4">Traditional &amp; auspicious for weddings and Diwali</td>
                  <td className="py-3 px-4">Universal housewarming &amp; corporate gift choice</td>
                  <td className="py-3 px-4">Modern statement piece for new homes</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ─── 8. INSTAGRAM / #SAJAVATHOME COMMUNITY GALLERY ─── */}
      <section className="w-full py-14 bg-[#FFFFFF]" ref={galleryRef as React.RefObject<HTMLElement>}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1F1D1B] block mb-1">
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
              className="text-xs font-semibold uppercase tracking-wider text-[#1F1D1B] hover:text-[#383430] mt-2 sm:mt-0 inline-flex items-center gap-1"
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
                className="reveal-scale group relative aspect-square overflow-hidden rounded-sm border border-[#D8D1C7] img-zoom cursor-pointer"
                onClick={() => onSelectCategory('all')}
              >
                <img
                  src={item.img}
                  alt={item.caption}
                  className="primary-img scroll-view-img w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <span className="text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                    <span>Shop Look</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 9. AEO FAQ SECTION — Voice & AI Search Optimized ─── */}
      <section className="w-full py-14 bg-[#FFFFFF] border-t border-[#D8D1C7]" aria-label="Frequently Asked Questions about Sajavat Brassware">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1F1D1B] block mb-1">
              Expert Answers
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B]">
              Your Brass Décor Questions, Answered
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5852] mt-2 max-w-xl mx-auto">
              From caring for heirloom brass urlis to choosing the right Diwali gift, our artisan experts answer your most common questions.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'What are the best home decoration items for a festive Indian home?',
                a: 'The most versatile festive home decoration items include handcrafted brass diyas for entryways and mandirs, scented soy or beeswax candles for living rooms, marigold and brass torans for doorways, and marble or brass serving accents for coffee tables.'
              },
              {
                q: 'How do I clean and maintain handcrafted brass diyas and home accents?',
                a: 'Clean brass diyas, platters, and accents with a natural paste of tamarind pulp and fine salt or Pitambari powder, buff gently with a soft microfiber cloth, rinse with lukewarm water, and pat completely dry. Avoid steel wool or harsh chemical cleaners.'
              },
              {
                q: 'How do I choose decorative candles for my living room or puja space?',
                a: 'Choose clean-burning soy wax or pure beeswax candles with unbleached cotton wicks for minimal soot. Warm notes like Mysore sandalwood, gulab, and mogra suit evening living spaces and meditation corners.'
              },
              {
                q: 'What decorative items make thoughtful gifts for Diwali and housewarmings?',
                a: 'Curated celebration gift boxes such as The Ananda Celebration Gift Box, brass diya pairs, hand-beaten brass coaster sets, and artisanal scented candles make practical, long-lasting gifts for Diwali, weddings, and housewarmings.'
              },
              {
                q: 'Does Sajavat offer free shipping across India?',
                a: 'Yes, Sajavat offers complimentary pan-India shipping on orders above ₹2,999. Orders under ₹2,999 carry a flat ₹150 shipping fee, with dispatch in protective multi-layer packaging.'
              }
            ].map((faq, i) => (
              <details
                key={i}
                className="group bg-white border border-[#D8D1C7] rounded-sm  open:"
              >
                <summary className="flex items-center justify-between px-5 py-4 cursor-pointer list-none gap-3 group-open:border-b group-open:border-[#D8D1C7]">
                  <h3 className="font-serif text-sm sm:text-base text-[#1F1D1B] group-open:text-[#1F1D1B] font-normal leading-snug transition-colors">
                    {faq.q}
                  </h3>
                  <span className="material-symbols-outlined text-[18px] text-[#1F1D1B] shrink-0 transition-transform duration-300 group-open:rotate-180">
                    expand_more
                  </span>
                </summary>
                <div className="px-5 py-4">
                  <p className="text-xs sm:text-sm text-[#5E5852] leading-relaxed">{faq.a}</p>
                </div>
              </details>
            ))}
          </div>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setCurrentView('care-guide')}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1F1D1B] hover:text-[#383430] btn-press"
            >
              <span>Read Our Complete Care Guide</span>
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
