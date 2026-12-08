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
  const [recentReviews, setRecentReviews] = useState<Array<{ id: string; author: string; city?: string; rating: number; title?: string; comment: string; productId?: string }>>([]);

  useEffect(() => {
    fetch('/api/reviews')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list = Array.isArray(data?.reviews) ? data.reviews : [];
        setRecentReviews(list.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const heroSlides: HeroSlide[] = useMemo(() => {
    const fallbackSlides: HeroSlide[] = [
      {
        id: 'slide-1',
        mediaType: 'image',
        mediaUrl:
          siteSettings?.heroImage && !siteSettings.heroImage.includes('googleusercontent.com')
            ? siteSettings.heroImage
            : '/uploads/products/mayura-brass-urli-lifestyle.jpg',
        eyebrow: 'Home Décor & Lifestyle',
        heading:
          siteSettings?.heroHeading && siteSettings.heroHeading !== 'Make Every Moment'
            ? siteSettings.heroHeading
            : 'The Little Details That Make a House',
        italicWord:
          siteSettings?.heroItalicWord && siteSettings.heroItalicWord !== 'Beautiful.'
            ? siteSettings.heroItalicWord
            : 'Feel Like Home.',
        subtitle:
          siteSettings?.heroSubtitle && !siteSettings.heroSubtitle.includes('Moradabad')
            ? siteSettings.heroSubtitle
            : 'Discover thoughtfully curated home décor and lifestyle pieces that bring warmth, beauty and personality into your everyday spaces.',
        primaryBtnText: siteSettings?.heroPrimaryBtnText || 'Explore Collection',
        primaryCategory: 'all',
        secondaryBtnText: 'Our Story',
        secondaryCategory: 'our-story'
      },
      {
        id: 'slide-2',
        mediaType: 'image',
        mediaUrl: '/uploads/products/morpankh-botanical-candle-teal-lifestyle.jpg',
        eyebrow: 'Warmth & Ambience',
        heading: 'Hand-Poured Candles',
        italicWord: 'for Quiet Evenings',
        subtitle:
          'Botanical tin candles, ceramic tealight holders, and ambient accents crafted to brighten your everyday corners.',
        primaryBtnText: 'Shop Candles',
        primaryCategory: 'candles-fragrance',
        secondaryBtnText: 'Explore All',
        secondaryCategory: 'all'
      },
      {
        id: 'slide-3',
        mediaType: 'image',
        mediaUrl: '/uploads/products/indigo-ceramic-serving-bowls-lifestyle.jpg',
        eyebrow: 'Tableware & Hosting',
        heading: 'Elevated Tableware &',
        italicWord: 'Thoughtful Gifts',
        subtitle:
          'Hand-painted ceramic bowls, mirror-base filigree trays, and celebration finds delivered across India.',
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

  // 6 Visual Category Items backed by real Sajavat catalog photography
  const categoryTiles = [
    {
      id: 'diyas-candle-holders',
      title: 'Diyas & Candle Holders',
      tagline: 'Brass Urlis & Crystal',
      startingPrice: 'From ₹599',
      image: '/uploads/products/mayura-brass-urli-main.jpg'
    },
    {
      id: 'candles-fragrance',
      title: 'Candles & Fragrance',
      tagline: 'Pure Soy & Botanicals',
      startingPrice: 'From ₹599',
      image: '/uploads/products/morpankh-botanical-candle-teal-main.jpg'
    },
    {
      id: 'festive-decorations',
      title: 'Festive Decorations',
      tagline: 'Hanging Lotus & Zari',
      startingPrice: 'From ₹699',
      image: '/uploads/products/gulabi-hanging-lotus-diya-main.jpg'
    },
    {
      id: 'home-accents',
      title: 'Home Accents',
      tagline: 'Urlis, Lamps & Sculptures',
      startingPrice: 'From ₹599',
      image: '/uploads/products/neelkanth-teal-gold-pedestal-urli.jpg'
    },
    {
      id: 'table-decor',
      title: 'Table Décor',
      tagline: 'Stoneware & Taper Stands',
      startingPrice: 'From ₹1,499',
      image: '/uploads/products/indigo-ceramic-serving-bowls-main.jpg'
    },
    {
      id: 'gifts-hampers',
      title: 'Gifts & Hampers',
      tagline: 'Filigree Baskets & Sets',
      startingPrice: 'From ₹1,799',
      image: '/uploads/products/zari-filigree-mirror-hamper-main.jpg'
    }
  ];

  // Highlights filtered by tab (8 items = 2 balanced 4-column rows on desktop)
  const highlightProducts = products.filter(p => {
    if (highlightTab === 'urlis') return p.id.includes('urli') || p.highlightCategory === 'urlis';
    if (highlightTab === 'aromatics') return p.category === 'candles-fragrance' || p.highlightCategory === 'aromatics';
    if (highlightTab === 'pairs') return p.highlightCategory === 'pairs' || p.name.includes('Pair') || p.name.includes('Set');
    return p.featured;
  }).slice(0, 8);

  // Customer Favorites / Bestsellers (next 4 distinct bestsellers not in first 8 highlights)
  const highlightIds = new Set(highlightProducts.map(p => p.id));
  const customerFavorites = products
    .filter(p => (p.bestseller || p.featured) && !highlightIds.has(p.id))
    .slice(0, 4);

  // Handpicked products for "Shop The Look" spotlight
  const spotlightProducts = products.filter(p => p.featured).slice(0, 2);

  return (
    <div ref={pageRevealRef} className="flex flex-col w-full bg-[#FFFFFF]">

      {/* ─── 1. HERO CAROUSEL (IMAGE ANIMATION + VIDEO SUPPORT) ─── */}
      <section
        className="relative w-full min-h-[460px] sm:min-h-[520px] lg:min-h-[600px] flex items-end lg:items-center overflow-hidden bg-[#1F1D1B]"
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
        <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:py-20 w-full">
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
                onClick={() => {
                  if (currentSlide.secondaryCategory === 'our-story') {
                    setCurrentView('our-story');
                  } else {
                    onSelectCategory(currentSlide.secondaryCategory || 'diyas-candle-holders');
                  }
                }}
                className="inline-flex justify-center items-center gap-2 px-8 py-3.5 bg-transparent text-[#FFFFFF] border border-[#FFFFFF]/80 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#FFFFFF] hover:text-[#6E1B2A] transition-colors btn-press"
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
      <section className="w-full py-10 sm:py-14 bg-[#FFFFFF]" id="trending-products">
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

      {/* ─── 5. SIGNATURE BESTSELLERS & FESTIVE SPOTLIGHT ─── */}
      {customerFavorites.length > 0 && (
        <section className="w-full py-14 bg-[#FAF8F5] border-t border-[#D8D1C7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#9C6B3F] block mb-1">
                  More From The Atelier
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B]">
                  Festive &amp; Gifting Favorites
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="text-xs font-semibold uppercase tracking-wider text-[#1F1D1B] hover:text-[#9C6B3F] mt-2 sm:mt-0 inline-flex items-center gap-1"
              >
                <span>View All {products.length} Pieces</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              {customerFavorites.map(p => (
                <div
                  key={p.id}
                  onClick={() => onSelectProduct(p)}
                  className="group flex flex-col bg-white rounded-sm border border-[#D8D1C7] card-lift overflow-hidden cursor-pointer"
                >
                  <div className="relative w-full aspect-[4/5] bg-[#EFEBE4] overflow-hidden img-zoom">
                    <img
                      src={p.images.main}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      className="primary-img w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 sm:p-4 flex flex-col flex-1">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-[#5E5852] mb-1">
                      {p.categoryLabel}
                    </span>
                    <h3 className="font-serif text-sm sm:text-base text-[#1F1D1B] font-normal line-clamp-1 mb-2">
                      {p.name}
                    </h3>
                    <div className="flex items-baseline gap-2 mt-auto">
                      <span className="text-sm font-bold text-[#1F1D1B]">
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
          </div>
        </section>
      )}

      {/* ─── 6. SHOP THE LOOK DUAL SPOTLIGHT ─── */}
      {spotlightProducts.length >= 2 && (
        <section className="w-full py-14 bg-[#FFFFFF] border-t border-[#D8D1C7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#9C6B3F] block mb-1">
                Editorial Spotlight
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B]">
                Curated Centerpieces
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {spotlightProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onSelectProduct(p)}
                  className="group grid grid-cols-1 sm:grid-cols-2 bg-[#FAF8F5] border border-[#D8D1C7] overflow-hidden cursor-pointer card-lift"
                >
                  <div className="aspect-square sm:aspect-auto bg-[#EFEBE4] overflow-hidden img-zoom">
                    <img
                      src={p.images.lifestyle || p.images.main}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      className="primary-img w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.22em] text-[#9C6B3F] font-semibold block mb-2">
                        {p.craftHeritage}
                      </span>
                      <h3 className="font-serif text-xl text-[#1F1D1B] mb-2">{p.name}</h3>
                      <p className="text-xs text-[#5E5852] line-clamp-3 leading-relaxed">
                        {p.description}
                      </p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-[#D8D1C7] flex items-center justify-between">
                      <span className="text-base font-bold text-[#1F1D1B]">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs uppercase tracking-wider font-semibold text-[#1F1D1B] group-hover:text-[#9C6B3F] inline-flex items-center gap-1">
                        <span>View Piece</span>
                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── 6. EDITORIAL OUR STORY SECTION ─── */}
      <section className="w-full py-10 sm:py-16 bg-[#FAF7F2] border-t border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="aspect-[4/5] overflow-hidden border border-[#E5DDD0] bg-[#F3ECE2]">
              <img
                src="/uploads/products/kamal-ceramic-lotus-tealight-lifestyle.jpg"
                alt="Kamal Ceramic Lotus tealights in a warm living room"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/5] overflow-hidden border border-[#E5DDD0] bg-[#F3ECE2] mt-4 sm:mt-6">
              <img
                src="/uploads/products/zari-filigree-mirror-hamper-lifestyle.jpg"
                alt="Zari Filigree Gold Mirror-Base Tray"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B68D40] block">
              Our Story
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#6E1B2A] leading-snug">
              A Little More About Sajavat
            </h2>
            <p className="text-sm text-[#4A443F] leading-relaxed">
              Some things simply make a space feel like home. A warm candle, a beautifully styled table, or a little detail that makes you smile every time you walk past it.
            </p>
            <p className="text-sm text-[#4A443F] leading-relaxed">
              At Sajavat, we bring together thoughtfully selected home décor and lifestyle pieces that add warmth, character, and charm to everyday spaces—without feeling complicated or out of reach.
            </p>
            <p className="font-serif italic text-lg text-[#6E1B2A] pt-1">
              &ldquo;Make Every Corner Feel Like Yours.&rdquo;
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setCurrentView('our-story');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#6E1B2A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#571420] transition-colors cursor-pointer"
              >
                <span>Discover Sajavat</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 7. WHY SHOP WITH SAJAVAT (TRUST & PREPAID CLARITY) ─── */}
      <section className="w-full py-12 bg-[#6E1B2A] text-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#E4C78D] block mb-1">
              Why Shop With Sajavat
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#FFFDF9]">
              Thoughtful Pieces, Transparent Care
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: 'auto_awesome',
                title: 'Curated For Everyday Homes',
                desc: 'Candles, decorative lights, tableware, and accents chosen to feel warm and effortless.'
              },
              {
                icon: 'verified_user',
                title: 'Secure Prepaid Checkout',
                desc: 'Online-only store accepting UPI, Visa, MasterCard & NetBanking (no COD) for fast, smooth dispatch.'
              },
              {
                icon: 'local_shipping',
                title: 'Free Shipping Above ₹2,999',
                desc: 'Pan-India tracked delivery with protective cushioning on every parcel.'
              },
              {
                icon: 'support_agent',
                title: 'Direct Concierge Support',
                desc: 'Prompt assistance for transit damage, styling questions, and gift orders.'
              }
            ].map((pillar) => (
              <div key={pillar.title} className="flex items-start gap-3 p-4 bg-[#FFFDF9]/5 border border-[#E4C78D]/20">
                <span className="material-symbols-outlined text-[22px] text-[#E4C78D] shrink-0 mt-0.5">
                  {pillar.icon}
                </span>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFDF9]">
                    {pillar.title}
                  </h3>
                  <p className="text-[11px] text-[#FAF7F2]/80 mt-1 leading-relaxed">{pillar.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 8. CUSTOMER REVIEWS & PATRON FEEDBACK ─── */}
      <section className="w-full py-10 sm:py-14 bg-[#FFFDF9] border-t border-[#E5DDD0]" ref={reviewsRef as React.RefObject<HTMLElement>}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B68D40] block mb-1">
                Customer Reviews
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B]">
                In Real Homes
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="text-xs font-semibold uppercase tracking-wider text-[#6E1B2A] hover:text-[#B68D40] mt-2 sm:mt-0 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Browse All Pieces</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>

          {recentReviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentReviews.map((rev) => (
                <div key={rev.id} className="bg-[#FAF7F2] border border-[#E5DDD0] p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-[#B68D40] mb-3">
                      {Array.from({ length: Math.max(1, Math.min(5, Math.round(rev.rating || 5))) }).map((_, idx) => (
                        <span key={idx} className="material-symbols-outlined text-[16px]">star</span>
                      ))}
                    </div>
                    {rev.title && <h3 className="font-serif text-base text-[#1F1D1B] mb-2">{rev.title}</h3>}
                    <p className="text-xs text-[#4A443F] leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-[#E5DDD0] text-[11px] text-[#5E5852]">
                    <span className="font-semibold text-[#1F1D1B]">{rev.author}</span>
                    {rev.city ? ` · ${rev.city}` : ''}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#FAF7F2] border border-[#E5DDD0] p-6 sm:p-10 text-center max-w-3xl mx-auto">
              <span className="material-symbols-outlined text-3xl text-[#B68D40] mb-2">rate_review</span>
              <h3 className="font-serif text-xl text-[#1F1D1B] mb-2">
                Verified Buyer Reviews Appear Here
              </h3>
              <p className="text-xs sm:text-sm text-[#5E5852] leading-relaxed mb-5">
                We only publish authentic reviews submitted by Sajavat customers on our product pages—never fabricated quotes. Explore any piece to read specifications or leave your feedback after delivery.
              </p>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="px-6 py-2.5 bg-[#6E1B2A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#571420] transition-colors cursor-pointer"
              >
                Explore Products
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ─── 8. INSTAGRAM / #SAJAVATHOME GALLERY ─── */}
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
                img: '/uploads/products/mayura-brass-urli-lifestyle.jpg',
                caption: 'Festive foyer with Mayura Peacock Brass Urli'
              },
              {
                img: '/uploads/products/kamal-ceramic-lotus-tealight-lifestyle.jpg',
                caption: 'Kamal Ceramic Lotus tealight styling'
              },
              {
                img: '/uploads/products/kamal-deepam-elevated-urli-lifestyle.jpg',
                caption: 'Kamal Deepam Elevated Lotus Urli centerpiece'
              },
              {
                img: '/uploads/products/indigo-ceramic-serving-bowls-lifestyle.jpg',
                caption: 'Handcrafted Indigo Ceramic Serving Bowls'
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
