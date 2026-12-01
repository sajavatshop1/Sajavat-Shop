import React from 'react';
import { useScrollRevealAll } from '../hooks/useScrollReveal';

interface AboutPageProps {
  setCurrentView: (view: string) => void;
  onSelectCategory?: (category: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  setCurrentView,
  onSelectCategory,
}) => {
  const storyRef = useScrollRevealAll();
  return (
    <div ref={storyRef} className="min-h-screen bg-[#FFFFFF] pt-12 pb-20">
      {/* Minimal Editorial Header */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center mb-16">
        <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#9C6B3F] mb-3 block">
          Our Story
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#1F1D1B] mb-5 leading-tight">
          Handcrafted Home Décor for Every Celebration
        </h1>
        <p className="text-[#5E5852] text-base sm:text-lg font-serif italic max-w-2xl mx-auto leading-relaxed">
          &ldquo;We believe a home should feel calm in its everyday quiet and radiant when gathered in celebration.&rdquo;
        </p>
      </div>

      {/* Main Story Grid */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Story Section 1 */}
        <div className="reveal grid grid-cols-1 md:grid-cols-2 gap-10 items-center border border-[#D8D1C7] p-8 sm:p-10 bg-[#FAF8F5]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9C6B3F] mb-2 block">
              01 · Brass &amp; Stone Craft
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-4">
              Grounded in Indian Material Heritage
            </h2>
            <p className="text-sm text-[#5E5852] leading-relaxed mb-4">
              Sajavat brings together handcrafted brass diyas, carved marble platters, terracotta vessels, and festive accents designed for contemporary Indian homes.
            </p>
            <p className="text-sm text-[#5E5852] leading-relaxed">
              Every piece is inspected before dispatch and finished to age gracefully—whether displayed on a living room coffee table, foyer console, or puja altar.
            </p>
          </div>
          <div className="overflow-hidden border border-[#D8D1C7] aspect-square bg-[#FFFFFF] img-zoom">
            <img
              src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80"
              alt="Handcrafted solid brassware and festive home decor by Sajavat"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Story Section 2 */}
        <div className="reveal grid grid-cols-1 md:grid-cols-2 gap-10 items-center border border-[#D8D1C7] p-8 sm:p-10 bg-[#FFFFFF]">
          <div className="order-2 md:order-1 overflow-hidden border border-[#D8D1C7] aspect-square bg-[#FAF8F5] img-zoom">
            <img
              src="https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=80"
              alt="Hand-poured soy and beeswax candles by Sajavat"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="order-1 md:order-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9C6B3F] mb-2 block">
              02 · Clean Wax &amp; Botanicals
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-4">
              Clean-Burning Soy &amp; Beeswax Candles
            </h2>
            <p className="text-sm text-[#5E5852] leading-relaxed mb-4">
              Our candles are poured using soy wax and pure beeswax with cotton wicks for a clean, low-soot burn suitable for indoor living and dining spaces.
            </p>
            <p className="text-sm text-[#5E5852] leading-relaxed">
              Fragrances draw from familiar Indian botanicals—sandalwood, gulab, and night-blooming mogra—housed in reusable ceramic and amber glass vessels.
            </p>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-[#D8D1C7] p-8 bg-[#FFFFFF]">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#9C6B3F] block mb-2">Materiality</span>
            <h3 className="font-serif text-lg text-[#1F1D1B] mb-2">Solid Brass, Marble &amp; Soy</h3>
            <p className="text-xs text-[#5E5852] leading-relaxed">
              Honest materials chosen for daily durability and effortless pairing across modern and traditional interiors.
            </p>
          </div>

          <div className="border border-[#D8D1C7] p-8 bg-[#FFFFFF]">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#9C6B3F] block mb-2">Dispatch</span>
            <h3 className="font-serif text-lg text-[#1F1D1B] mb-2">Pan-India Tracked Delivery</h3>
            <p className="text-xs text-[#5E5852] leading-relaxed">
              Complimentary shipping across India on orders above ₹2,999, packed in protective multi-layer cushioning.
            </p>
          </div>

          <div className="border border-[#D8D1C7] p-8 bg-[#FFFFFF]">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#9C6B3F] block mb-2">Assurance</span>
            <h3 className="font-serif text-lg text-[#1F1D1B] mb-2">7-Day Transit Support</h3>
            <p className="text-xs text-[#5E5852] leading-relaxed">
              Prompt replacement or refund support if any handcrafted piece arrives damaged during transit.
            </p>
          </div>
        </div>

        {/* Minimal Call to Action */}
        <div className="bg-[#1F1D1B] p-10 sm:p-12 text-center text-[#FFFFFF]">
          <h2 className="font-serif text-2xl sm:text-3xl mb-3">
            Explore the Collection
          </h2>
          <p className="text-[#FAF8F5]/80 text-xs sm:text-sm max-w-lg mx-auto mb-7 leading-relaxed">
            Discover brass diyas, scented candles, marble platters, and curated festive gifts.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (onSelectCategory) onSelectCategory('all');
                else setCurrentView('shop');
              }}
              className="px-7 py-3 bg-[#FFFFFF] text-[#1F1D1B] font-semibold text-xs tracking-[0.18em] uppercase hover:bg-[#EFEBE4] transition-colors"
            >
              Shop All Products
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('journal')}
              className="px-7 py-3 bg-transparent border border-[#FFFFFF]/50 text-[#FFFFFF] font-semibold text-xs tracking-[0.18em] uppercase hover:bg-[#FFFFFF] hover:text-[#1F1D1B] transition-colors"
            >
              Read The Journal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
