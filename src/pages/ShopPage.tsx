import React, { useState, useMemo, useEffect } from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useScrollRevealAll } from '../hooks/useScrollReveal';

interface ShopPageProps {
  products: Product[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  onSelectProduct: (product: Product) => void;
  setCurrentView: (view: string) => void;
  categorySeo?: Record<string, { h1Override?: string; seoContentIntro?: string }>;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  selectedCategory,
  setSelectedCategory,
  onSelectProduct,
  setCurrentView,
  categorySeo
}) => {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const productGridRef = useScrollRevealAll();

  // Filters state
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [priceRanges, setPriceRanges] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [gridColumns, setGridColumns] = useState<3 | 4>(3);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedMaterials, priceRanges, inStockOnly, sortBy]);

  const categories = [
    { id: 'all', label: 'All Products', count: products.length },
    { id: 'bestsellers', label: 'Bestsellers', count: products.filter(p => p.bestseller).length },
    { id: 'new-arrivals', label: 'New Arrivals', count: products.filter(p => !p.bestseller).length || products.length },
    { id: 'under-699', label: 'Under ₹699', count: products.filter(p => p.price <= 699).length },
    { id: 'thoughtful-gifting', label: 'Thoughtful Gifting', count: products.filter(p => p.category === 'gifts-hampers' || p.category === 'candles-fragrance').length },
    { id: 'everyday-essentials', label: 'Everyday Essentials', count: products.filter(p => p.category === 'table-decor' || p.category === 'home-accents').length },
    { id: 'diyas-candle-holders', label: 'Diyas & Candle Holders', count: products.filter(p => p.category === 'diyas-candle-holders').length },
    { id: 'candles-fragrance', label: 'Candles & Fragrance', count: products.filter(p => p.category === 'candles-fragrance').length },
    { id: 'festive-decorations', label: 'Festive Decorations', count: products.filter(p => p.category === 'festive-decorations').length },
    { id: 'home-accents', label: 'Home Accents', count: products.filter(p => p.category === 'home-accents').length },
    { id: 'table-decor', label: 'Table Décor', count: products.filter(p => p.category === 'table-decor').length },
    { id: 'gifts-hampers', label: 'Gifts & Hampers', count: products.filter(p => p.category === 'gifts-hampers').length }
  ];

  const materials = ['Brass', 'Soy Wax', 'Ceramic', 'Crystal', 'Iron', 'Glass'];

  const toggleMaterial = (mat: string) => {
    setSelectedMaterials(prev =>
      prev.includes(mat) ? prev.filter(m => m !== mat) : [...prev, mat]
    );
  };

  const togglePriceRange = (range: string) => {
    setPriceRanges(prev =>
      prev.includes(range) ? prev.filter(r => r !== range) : [...prev, range]
    );
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedMaterials([]);
    setPriceRanges([]);
    setInStockOnly(false);
    setSortBy('featured');
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Category or Curated Collection
    if (selectedCategory && selectedCategory !== 'all') {
      if (selectedCategory === 'bestsellers') {
        list = list.filter(p => p.bestseller);
      } else if (selectedCategory === 'new-arrivals') {
        const nonBest = list.filter(p => !p.bestseller);
        list = nonBest.length > 0 ? nonBest : list;
      } else if (selectedCategory === 'under-699') {
        list = list.filter(p => p.price <= 699);
      } else if (selectedCategory === 'thoughtful-gifting') {
        list = list.filter(p => p.category === 'gifts-hampers' || p.category === 'candles-fragrance');
      } else if (selectedCategory === 'everyday-essentials') {
        list = list.filter(p => p.category === 'table-decor' || p.category === 'home-accents');
      } else {
        list = list.filter(p => p.category === selectedCategory);
      }
    }

    // Material
    if (selectedMaterials.length > 0) {
      list = list.filter(p => selectedMaterials.some(m => p.material.toLowerCase().includes(m.toLowerCase())));
    }

    // Price Ranges
    if (priceRanges.length > 0) {
      list = list.filter(p => {
        return priceRanges.some(range => {
          if (range === 'under-699') return p.price <= 699;
          if (range === '700-1499') return p.price >= 700 && p.price <= 1499;
          if (range === '1500-2499') return p.price >= 1500 && p.price <= 2499;
          if (range === 'above-2500') return p.price >= 2500;
          return true;
        });
      });
    }

    // In Stock
    if (inStockOnly) {
      list = list.filter(p => p.stock > 0);
    }

    // Sort
    if (sortBy === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'newest') {
      list.sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    return list;
  }, [products, selectedCategory, selectedMaterials, priceRanges, inStockOnly, sortBy]);

  useEffect(() => {
    const container = productGridRef.current;
    if (!container) return;
    const raf = requestAnimationFrame(() => {
      container.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
        el.classList.add('visible');
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [currentPage, filteredProducts.length]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    selectedMaterials.length +
    priceRanges.length +
    (inStockOnly ? 1 : 0);

  return (
    <div className="flex flex-col w-full">
      {/* 1. Breadcrumbs & Category Hero */}
      <section className="w-full bg-[#FAF8F5] px-4 sm:px-6 lg:px-8 pt-5 pb-8 sm:pt-6 sm:pb-12 border-b border-[#D8D1C7]">
        <div className="max-w-7xl mx-auto flex flex-col gap-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#5E5852]">
            <button type="button" onClick={() => setCurrentView('home')} className="hover:text-[#1F1D1B] transition-colors">
              Home
            </button>
            <span className="opacity-50">/</span>
            <button type="button" onClick={() => setSelectedCategory('all')} className="hover:text-[#1F1D1B] transition-colors">
              Shop
            </button>
            <span className="opacity-50">/</span>
            <span className="text-[#1F1D1B] font-semibold">
              {categories.find(c => c.id === selectedCategory)?.label || 'All Collections'}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end pt-2">
            <div className="lg:col-span-8 flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E1B2A]">
                {selectedCategory !== 'all' ? 'Curated Collection' : 'Sajavat Catalogue'}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1F1D1B] tracking-tight">
                {categorySeo?.[selectedCategory]?.h1Override || (
                  selectedCategory === 'diyas-candle-holders'
                  ? 'Diyas, Brass Urlis & Decorative Candle Holders'
                  : selectedCategory === 'candles-fragrance'
                  ? 'Decorative & Scented Candles for Home'
                  : selectedCategory === 'festive-decorations'
                  ? 'Festive Decorations & Hanging Lamps'
                  : selectedCategory === 'home-accents'
                  ? 'Home Accents & Statement Pieces'
                  : selectedCategory === 'table-decor'
                  ? 'Table Décor & Centerpiece Accents'
                  : selectedCategory === 'gifts-hampers'
                  ? 'Thoughtful Gifts & Celebration Hampers'
                  : selectedCategory === 'under-699'
                  ? 'Home Décor & Gifts Under ₹699'
                  : selectedCategory === 'bestsellers'
                  ? 'Bestselling Home Décor Pieces'
                  : selectedCategory === 'new-arrivals'
                  ? 'New Arrivals for Everyday Living'
                  : selectedCategory === 'thoughtful-gifting'
                  ? 'Thoughtful Home Décor Gifts'
                  : selectedCategory === 'everyday-essentials'
                  ? 'Everyday Home Essentials'
                  : 'Home Décor & Lifestyle Collection'
                )}
              </h1>
              <p className="text-sm sm:text-base text-[#5E5852] max-w-2xl leading-relaxed mt-1">
                {categorySeo?.[selectedCategory]?.seoContentIntro || (
                  selectedCategory === 'diyas-candle-holders'
                  ? 'Explore brass urlis, ceramic lotus tealight holders, filigree hurricane lanterns, and crystal candle stands crafted to bring warm light into living rooms and pooja corners.'
                  : selectedCategory === 'candles-fragrance'
                  ? 'Discover hand-painted botanical soy tin candles, unscented dining pillars, glass hurricane sets, and flameless real-wax LED candles for calm everyday ambience.'
                  : selectedCategory === 'festive-decorations'
                  ? 'Brighten doorways, balconies, and mandirs with lightweight woven gold wire lanterns, beaded kalash diyas, and handcrafted hanging lotus lamps.'
                  : selectedCategory === 'home-accents'
                  ? 'Shop distinctive pedestal urlis, crystal globe night lamps, warm LED flame lamps, and sculptural tabletop showpieces for shelves and consoles.'
                  : selectedCategory === 'table-decor'
                  ? 'Style coffee and dining tables with hand-painted stoneware ceramic serving bowls, brushed gold taper candle holders, and brass tripod pedestal stands.'
                  : selectedCategory === 'gifts-hampers'
                  ? 'Ready-to-gift home décor sets including mirror-base filigree serving baskets and stained-glass lantern trios for housewarmings, weddings, and festive hosting.'
                  : selectedCategory === 'under-699'
                  ? 'Affordable home décor and gifting pieces priced at ₹599–₹699—from pearl-bordered filigree tealight diyas to hanging lotus accents and crystal holders.'
                  : 'Discover thoughtfully curated home décor, candles, decorative lights, tableware, and celebration accents designed to make every corner feel like home.'
                )}
              </p>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end items-center text-[#5E5852]">
              <div className="bg-[#FFFFFF] px-4 py-3 rounded border border-[#D8D1C7] flex items-center gap-3 ">
                <span className="material-symbols-outlined text-[#1F1D1B] text-[24px]">
                  workspace_premium
                </span>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6E1B2A]">
                    Thoughtful Curation
                  </span>
                  <span className="text-xs text-[#1F1D1B] font-medium">
                    Prepaid Store · Pan-India Tracked Shipping
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Category Pills Scroll row */}
          <div className="flex items-center gap-2 overflow-x-auto pt-6 pb-2 border-b border-[#D8D1C7]/60 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`pb-2 px-3 text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'text-[#1F1D1B] font-semibold border-b-2 border-[#1F1D1B]'
                    : 'text-[#5E5852] hover:text-[#1F1D1B]'
                }`}
              >
                {cat.label} ({cat.count})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Toolbar (Sticky top) */}
      <section className="w-full bg-[#FFFFFF] px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 sticky top-16 z-30 border-b border-[#D8D1C7]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xs text-[#5E5852]">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'creation' : 'creations'}
            </span>

            {activeFilterCount > 0 && (
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-wider text-[#1F1D1B] font-semibold bg-[#EFEBE4] px-2.5 py-1 rounded">
                  {activeFilterCount} active filter{activeFilterCount > 1 ? 's' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[11px] text-[#5E5852] hover:text-[#1F1D1B] underline uppercase tracking-wider"
                >
                  Reset
                </button>
              </div>
            )}

            {/* Mobile Filter Toggle */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden text-xs uppercase tracking-wider text-[#1F1D1B] font-semibold flex items-center gap-1 border border-[#1F1D1B]/40 px-2.5 py-1 rounded"
            >
              <span className="material-symbols-outlined text-[16px]">tune</span>
              <span>Refine ({activeFilterCount})</span>
            </button>
          </div>

          <div className="flex items-center gap-5">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 text-xs text-[#5E5852]">
              <span className="hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="bg-transparent text-[#1F1D1B] font-medium py-1 px-2 border border-[#D8D1C7] rounded text-xs focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured Curations</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Patron Rating</option>
                <option value="newest">New Releases</option>
              </select>
            </div>

            {/* Grid Switcher (Desktop) */}
            <div className="hidden lg:flex items-center gap-1 border border-[#D8D1C7] rounded p-0.5">
              <button
                type="button"
                onClick={() => setGridColumns(3)}
                title="3-Column View"
                className={`p-1 rounded ${
                  gridColumns === 3 ? 'bg-[#1F1D1B] text-white' : 'text-[#5E5852] hover:text-[#1F1D1B]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">view_module</span>
              </button>
              <button
                type="button"
                onClick={() => setGridColumns(4)}
                title="4-Column View"
                className={`p-1 rounded ${
                  gridColumns === 4 ? 'bg-[#1F1D1B] text-white' : 'text-[#5E5852] hover:text-[#1F1D1B]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">grid_view</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Catalog Layout (Left Sidebar + Right Products Grid) */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Filter Sidebar */}
          <aside
            className={`${
              mobileFilterOpen ? 'block' : 'hidden'
            } lg:block lg:col-span-3 flex-col space-y-6 pr-4 border-r border-[#D8D1C7]`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#D8D1C7]">
              <span className="font-serif text-lg text-[#1F1D1B]">Refine Creations</span>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[11px] uppercase tracking-widest text-[#5E5852] hover:text-[#1F1D1B]"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="flex flex-col space-y-2.5 pb-5 border-b border-[#D8D1C7]">
              <span className="text-[10px] uppercase tracking-widest text-[#5E5852] font-semibold">
                Category
              </span>
              <div className="flex flex-col space-y-1.5 text-xs">
                {categories.map(cat => (
                  <label
                    key={cat.id}
                    className="flex items-center justify-between text-[#1F1D1B] hover:text-[#1F1D1B] cursor-pointer py-0.5"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="category-filter"
                        checked={selectedCategory === cat.id}
                        onChange={() => setSelectedCategory(cat.id)}
                        className="accent-[#800020]"
                      />
                      <span>{cat.label}</span>
                    </span>
                    <span className="text-[10px] text-[#5E5852] font-medium">{cat.count}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="flex flex-col space-y-2.5 pb-5 border-b border-[#D8D1C7]">
              <span className="text-[10px] uppercase tracking-widest text-[#5E5852] font-semibold">
                Price Range
              </span>
              <div className="flex flex-col space-y-1.5 text-xs">
                {[
                  { id: 'under-699', label: 'Under ₹699', count: products.filter(p => p.price <= 699).length },
                  { id: '700-1499', label: '₹700 – ₹1,499', count: products.filter(p => p.price >= 700 && p.price <= 1499).length },
                  { id: '1500-2499', label: '₹1,500 – ₹2,499', count: products.filter(p => p.price >= 1500 && p.price <= 2499).length },
                  { id: 'above-2500', label: '₹2,500 & Above', count: products.filter(p => p.price >= 2500).length }
                ].map(r => (
                  <label
                    key={r.id}
                    className="flex items-center justify-between text-[#1F1D1B] hover:text-[#1F1D1B] cursor-pointer py-0.5"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={priceRanges.includes(r.id)}
                        onChange={() => togglePriceRange(r.id)}
                        className="accent-[#800020] rounded"
                      />
                      <span>{r.label}</span>
                    </span>
                    <span className="text-[10px] text-[#5E5852]">{r.count}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Material */}
            <div className="flex flex-col space-y-2.5 pb-5 border-b border-[#D8D1C7]">
              <span className="text-[10px] uppercase tracking-widest text-[#5E5852] font-semibold">
                Artisan Material
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {materials.map(mat => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => toggleMaterial(mat)}
                    className={`px-2.5 py-1 rounded-sm text-[10px] uppercase tracking-wider transition-colors ${
                      selectedMaterials.includes(mat)
                        ? 'bg-[#1F1D1B] text-white font-medium'
                        : 'border border-[#D8D1C7] text-[#5E5852] hover:border-[#1F1D1B] hover:text-[#1F1D1B]'
                    }`}
                  >
                    {mat}
                  </button>
                ))}
              </div>
            </div>

            {/* In Stock Only Switch */}
            <div className="flex items-center justify-between py-2">
              <span className="text-[10px] uppercase tracking-widest text-[#5E5852] font-semibold">
                In Stock Only
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={e => setInStockOnly(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-8 h-4 bg-[#E6D7C3] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#1F1D1B]" />
              </label>
            </div>

            {/* Gifting Concierge Callout */}
            <div className="pt-5 border-t border-[#D8D1C7] flex flex-col gap-1.5 bg-[#FAF8F5] p-4 rounded">
              <span className="text-[10px] uppercase tracking-widest text-[#1F1D1B] font-semibold">
                Gifting Concierge
              </span>
              <p className="text-xs text-[#5E5852] leading-relaxed">
                Bespoke festive gift curation and custom packing for weddings and intimate gatherings.
              </p>
              <button
                type="button"
                onClick={() => setCurrentView('customer-care')}
                className="text-[11px] text-[#1F1D1B] font-semibold uppercase tracking-wider hover:underline inline-flex items-center gap-1 mt-1"
              >
                <span>Enquire Now</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
          </aside>

          {/* Right Product Grid Area */}
          <main className="lg:col-span-9 flex flex-col space-y-12">
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center text-[#5E5852] flex flex-col items-center">
                <span className="material-symbols-outlined text-4xl mb-2 text-[#E6D7C3]">
                  filter_alt_off
                </span>
                <h3 className="font-serif text-xl text-[#1F1D1B]">No objects match your filter</h3>
                <p className="text-xs mt-1 mb-4">Try clearing active filters to view all celebratory works.</p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-5 py-2 bg-[#1F1D1B] text-white text-xs uppercase tracking-wider"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div
                ref={productGridRef}
                className={`grid grid-cols-1 sm:grid-cols-2 ${
                  gridColumns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                } gap-x-6 gap-y-10 stagger-children`}
              >
                {filteredProducts
                  .slice((Math.min(currentPage, Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE))) - 1) * ITEMS_PER_PAGE, Math.min(currentPage, Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE))) * ITEMS_PER_PAGE)
                  .map((p, idx) => (
                  <article key={p.id} className="group flex flex-col card-lift reveal">

                    <div className="relative w-full aspect-[4/5] bg-[#EFEBE4] overflow-hidden rounded-sm img-zoom">
                      <img
                        alt={p.name}
                        src={p.images.main}
                        loading={idx < 6 ? 'eager' : 'lazy'}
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

                      {/* Badges */}
                      <div className="absolute top-2 left-2 flex flex-col gap-1">
                        {p.bestseller && (
                          <span className="bg-[#1F1D1B] text-[#FAF8F5] text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5">
                            Bestseller
                          </span>
                        )}
                        {p.originalPrice && (
                          <span className="bg-[#2D7A2D] text-white text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5">
                            {Math.round((1 - p.price / p.originalPrice) * 100)}% off
                          </span>
                        )}
                      </div>

                      {/* Wishlist Button */}
                      <button
                        type="button"
                        aria-label="Add to Wishlist"
                        onClick={() => toggleWishlist(p.id)}
                        className="absolute top-2 right-2 w-9 h-9 rounded-full bg-[#FFFFFF]/90 hover:bg-white text-[#5E5852] hover:text-[#1F1D1B] flex items-center justify-center transition-all   btn-press"
                      >
                        <span
                          className={`material-symbols-outlined text-[18px] transition-all ${
                            isWishlisted(p.id) ? 'text-[#D45060]' : ''
                          }`}
                          style={isWishlisted(p.id) ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          favorite
                        </span>
                      </button>

                      {/* Quick Add Button — slides up */}
                      <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                        <button
                          type="button"
                          onClick={() => addToCart(p, 1)}
                          className="w-full py-2.5 px-3 bg-[#FFFFFF] text-[#1F1D1B] hover:bg-[#1F1D1B] hover:text-[#FAF8F5] rounded-sm text-xs uppercase tracking-wider font-semibold  transition-colors flex items-center justify-center gap-1.5 btn-press"
                        >
                          <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                          <span>Quick Add</span>
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 flex flex-col gap-1">
                      <span className="text-[10px] text-[#5E5852] tracking-widest uppercase">
                        {p.material} • {p.craftHeritage.split(' ')[0]}
                      </span>

                      <h3
                        onClick={() => onSelectProduct(p)}
                        className="font-serif text-[15px] text-[#1F1D1B] group-hover:text-[#1F1D1B] transition-colors duration-200 leading-snug font-normal cursor-pointer line-clamp-1"
                      >
                        {p.name}
                      </h3>

                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="text-sm font-semibold text-[#1F1D1B]">
                          ₹{p.price.toLocaleString('en-IN')}
                        </span>
                        {p.originalPrice && (
                          <span className="text-xs text-[#5E5852] line-through opacity-70">
                            ₹{p.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}


            {/* Pagination & Progress */}
            {filteredProducts.length > 0 && (() => {
              const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
              const safePage = Math.min(currentPage, totalPages);
              const startItem = (safePage - 1) * ITEMS_PER_PAGE + 1;
              const endItem = Math.min(safePage * ITEMS_PER_PAGE, filteredProducts.length);
              const goToPage = (page: number) => {
                const next = Math.max(1, Math.min(totalPages, page));
                setCurrentPage(next);
                if (productGridRef.current) {
                  const top = productGridRef.current.getBoundingClientRect().top + window.scrollY - 100;
                  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
                }
              };
              return (
                <div className="flex flex-col items-center justify-center gap-4 pt-8 border-t border-[#D8D1C7]">
                  <div className="flex flex-col items-center gap-1.5 w-full max-w-xs text-center">
                    <span className="text-xs text-[#5E5852]">
                      Showing {startItem}–{endItem} of {filteredProducts.length} mindful creations
                    </span>
                    <div className="w-full h-1 bg-[#E6D7C3] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1F1D1B] rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.round((endItem / filteredProducts.length) * 100))}%` }}
                      />
                    </div>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center gap-2 mt-2 flex-wrap justify-center">
                      {safePage > 1 && (
                        <button
                          type="button"
                          onClick={() => goToPage(safePage - 1)}
                          className="px-3 h-8 rounded bg-[#EFEBE4] text-[#1F1D1B] text-xs font-semibold hover:bg-[#1F1D1B] hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">chevron_left</span>
                          <span>Prev</span>
                        </button>
                      )}
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => goToPage(pageNum)}
                          aria-current={pageNum === safePage ? 'page' : undefined}
                          className={`w-8 h-8 rounded text-xs font-semibold transition-colors cursor-pointer ${
                            pageNum === safePage
                              ? 'bg-[#1F1D1B] text-white'
                              : 'bg-[#EFEBE4] text-[#1F1D1B] hover:bg-[#1F1D1B] hover:text-white'
                          }`}
                        >
                          {pageNum}
                        </button>
                      ))}
                      {safePage < totalPages && (
                        <button
                          type="button"
                          onClick={() => goToPage(safePage + 1)}
                          className="px-3 h-8 rounded bg-[#EFEBE4] text-[#1F1D1B] text-xs font-semibold hover:bg-[#1F1D1B] hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <span>Next</span>
                          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </main>
        </div>
      </section>

      {/* 4. Minimalist Policy & Guide Strip */}
      <section className="w-full bg-[#FAF8F5] px-4 sm:px-6 lg:px-8 py-8 border-t border-[#D8D1C7]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#5E5852]">
          <span>Handcrafted in India · Free Shipping Above ₹2,999 · 7-Day Transit Support</span>
          <div className="flex flex-wrap gap-5 font-semibold uppercase tracking-wider text-[#1F1D1B]">
            <button type="button" onClick={() => setCurrentView('care-guide')} className="hover:text-[#9C6B3F] transition-colors">
              Care Guide
            </button>
            <button type="button" onClick={() => setCurrentView('shipping-policy')} className="hover:text-[#9C6B3F] transition-colors">
              Shipping Policy
            </button>
            <button type="button" onClick={() => setCurrentView('return-policy')} className="hover:text-[#9C6B3F] transition-colors">
              Returns
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
