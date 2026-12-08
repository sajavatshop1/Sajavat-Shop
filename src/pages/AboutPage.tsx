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

  const handleExplore = (category = 'all') => {
    if (onSelectCategory) onSelectCategory(category);
    else setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div ref={storyRef} className="min-h-screen bg-[#FAF7F2] text-[#1F1D1B]">
      {/* 1. Editorial Introductory Banner */}
      <section className="relative w-full overflow-hidden border-b border-[#E5DDD0] bg-[#6E1B2A] text-[#FAF7F2]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 px-5 sm:px-10 lg:px-14 py-10 sm:py-20">
            <span className="inline-block text-[11px] font-semibold tracking-[0.26em] uppercase text-[#E4C78D] border-b border-[#B68D40]/60 pb-1 mb-5">
              Our Story
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal leading-tight text-[#FFFDF9] mb-5">
              A Little More About Sajavat
            </h1>
            <p className="text-sm sm:text-base text-[#FAF7F2]/90 leading-relaxed max-w-xl mb-8">
              Thoughtfully curated home décor and lifestyle pieces designed to bring warmth, beauty, and personality into your everyday spaces.
            </p>
            <button
              type="button"
              onClick={() => handleExplore('all')}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#FFFDF9] text-[#6E1B2A] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#F3ECE2] transition-colors cursor-pointer"
            >
              <span>Discover Sajavat</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>

          <div className="lg:col-span-6 h-72 sm:h-96 lg:h-[480px] relative overflow-hidden bg-[#4F131E]">
            <img
              src="/uploads/products/mayura-brass-urli-lifestyle.jpg"
              alt="Mayura Peacock Brass Urli and warm tealight glow by Sajavat"
              className="w-full h-full object-cover"
              loading="eager"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#6E1B2A]/40 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#6E1B2A]/35 lg:via-transparent" />
          </div>
        </div>
      </section>

      {/* 2. Split Storytelling Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="reveal grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Lifestyle Photography */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[4/5] overflow-hidden border border-[#E5DDD0] bg-[#F3ECE2]">
              <img
                src="/uploads/products/kamal-ceramic-lotus-tealight-lifestyle.jpg"
                alt="Kamal Ceramic Lotus tealight holders styled on a warm tabletop"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="aspect-[4/5] overflow-hidden border border-[#E5DDD0] bg-[#F3ECE2] mt-6">
              <img
                src="/uploads/products/morpankh-botanical-candle-teal-lifestyle.jpg"
                alt="Morpankh Hand-Painted Botanical Tin Candle"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>

          {/* Editorial Narrative */}
          <div className="lg:col-span-6 space-y-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B68D40] block">
              Our Philosophy
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#6E1B2A] leading-snug">
              Beauty in the Everyday Details
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-[#4A443F] leading-relaxed">
              <p>
                Some things simply make a space feel like home. A warm candle, a beautifully styled table, or a little detail that makes you smile every time you walk past it.
              </p>
              <p>
                At Sajavat, we believe that creating a beautiful home is all about the little things. We bring together thoughtfully selected home décor and lifestyle pieces that add warmth, character and charm to everyday spaces.
              </p>
              <p>
                Our idea is simple: beautiful things don&apos;t have to be complicated or out of reach. Whether you&apos;re refreshing your own space or looking for something special to gift someone, we want every Sajavat find to bring a little more beauty into your everyday life.
              </p>
              <p>
                Because sometimes, it&apos;s the smallest details that make the biggest difference.
              </p>
            </div>
            <p className="font-serif italic text-xl sm:text-2xl text-[#6E1B2A] pt-3 border-t border-[#E5DDD0]">
              &ldquo;Make Every Corner Feel Like Yours.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* 3. What Makes the Sajavat Collection Special */}
      <section className="w-full bg-[#F3ECE2]/65 border-y border-[#E5DDD0] py-10 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B68D40] block mb-2">
              Curated With Intention
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-3">
              What Makes the Sajavat Collection Special
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5852] leading-relaxed">
              Every piece in our catalogue is chosen to sit effortlessly in real homes—balancing warm materials, timeless silhouettes, and accessible pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="reveal bg-[#FFFDF9] border border-[#E5DDD0] p-7 flex flex-col">
              <div className="aspect-[16/10] overflow-hidden mb-5 bg-[#F3ECE2] border border-[#E5DDD0]">
                <img
                  src="/uploads/products/morpankh-botanical-candle-teal-lifestyle.jpg"
                  alt="Sajavat scented botanical candles and decorative holders"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B68D40] mb-1.5">
                Warm Lighting &amp; Scent
              </span>
              <h3 className="font-serif text-lg text-[#1F1D1B] mb-2">
                Candles &amp; Ambient Glow
              </h3>
              <p className="text-xs text-[#5E5852] leading-relaxed flex-1">
                From botanical tin candles and sculpted tealight holders to decorative crystal lamps that soften evening corners.
              </p>
              <button
                type="button"
                onClick={() => handleExplore('candles-fragrance')}
                className="mt-4 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6E1B2A] hover:text-[#B68D40] transition-colors cursor-pointer"
              >
                Explore Candles →
              </button>
            </div>

            <div className="reveal bg-[#FFFDF9] border border-[#E5DDD0] p-7 flex flex-col">
              <div className="aspect-[16/10] overflow-hidden mb-5 bg-[#F3ECE2] border border-[#E5DDD0]">
                <img
                  src="/uploads/products/indigo-ceramic-serving-bowls-lifestyle.jpg"
                  alt="Sajavat ceramic serving bowls and table accents"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B68D40] mb-1.5">
                Table &amp; Hosting
              </span>
              <h3 className="font-serif text-lg text-[#1F1D1B] mb-2">
                Tableware &amp; Decorative Trays
              </h3>
              <p className="text-xs text-[#5E5852] leading-relaxed flex-1">
                Hand-painted ceramic bowls, mirror-base filigree trays, and statement centerpieces made for both everyday dining and hosting.
              </p>
              <button
                type="button"
                onClick={() => handleExplore('table-decor')}
                className="mt-4 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6E1B2A] hover:text-[#B68D40] transition-colors cursor-pointer"
              >
                Explore Table Décor →
              </button>
            </div>

            <div className="reveal bg-[#FFFDF9] border border-[#E5DDD0] p-7 flex flex-col">
              <div className="aspect-[16/10] overflow-hidden mb-5 bg-[#F3ECE2] border border-[#E5DDD0]">
                <img
                  src="/uploads/products/zari-filigree-mirror-hamper-lifestyle.jpg"
                  alt="Sajavat gift-ready home accents and festive centerpieces"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B68D40] mb-1.5">
                Thoughtful Gifting
              </span>
              <h3 className="font-serif text-lg text-[#1F1D1B] mb-2">
                Pieces Worth Sharing
              </h3>
              <p className="text-xs text-[#5E5852] leading-relaxed flex-1">
                Meaningful housewarming, festive, and celebration finds starting at ₹599—easy to choose, memorable to receive.
              </p>
              <button
                type="button"
                onClick={() => handleExplore('gifts-hampers')}
                className="mt-4 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6E1B2A] hover:text-[#B68D40] transition-colors cursor-pointer"
              >
                Explore Gifting →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Final Editorial CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="bg-[#6E1B2A] border border-[#B68D40]/40 p-6 sm:p-14 text-center text-[#FAF7F2]">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E4C78D] block mb-2">
            Make Every Corner Feel Like Yours
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl text-[#FFFDF9] mb-3">
            Ready to Style Your Space?
          </h2>
          <p className="text-[#FAF7F2]/85 text-xs sm:text-sm max-w-lg mx-auto mb-7 leading-relaxed">
            Browse our full collection of candles, decorative lights, tableware, urlis, and home accents.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleExplore('all')}
              className="px-8 py-3.5 bg-[#FFFDF9] text-[#6E1B2A] font-semibold text-xs tracking-[0.18em] uppercase hover:bg-[#F3ECE2] transition-colors cursor-pointer"
            >
              Discover Sajavat
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('contact')}
              className="px-8 py-3.5 bg-transparent border border-[#E4C78D]/70 text-[#FFFDF9] font-semibold text-xs tracking-[0.18em] uppercase hover:bg-[#FFFDF9] hover:text-[#6E1B2A] transition-colors cursor-pointer"
            >
              Contact Concierge
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
