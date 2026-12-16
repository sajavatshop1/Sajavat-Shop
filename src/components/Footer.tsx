import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { FestivePlacementLayer } from './festive/FestiveOverlayEngine';

interface FooterProps {
  setCurrentView: (view: string) => void;
  onSelectCategory?: (category: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentView, onSelectCategory }) => {
  const { showToast, setIsOrderLookupOpen } = useCart();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      showToast(data.message || 'Subscribed to Sajavat Journal & seasonal previews.');
      setSubscribed(true);
      setEmail('');
    } catch {
      showToast('Thank you for subscribing to Sajavat.');
      setSubscribed(true);
      setEmail('');
    }
  };

  const handleCategory = (cat: string) => {
    if (onSelectCategory) onSelectCategory(cat);
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative w-full bg-[#FAF8F5] text-[#1F1D1B] border-t border-[#D8D1C7]">
      <FestivePlacementLayer placement="footer" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 sm:pb-10">
        {/* ── 1. Minimalist Newsletter Strip ("Be In The Know" — Good Earth Style) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 pb-8 sm:pb-12 border-b border-[#D8D1C7] items-end">
          <div className="lg:col-span-5 space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9C6B3F] block">
              Be In The Know
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1F1D1B]">
              Seasonal Editions &amp; Styling Notes
            </h2>
            <p className="text-xs text-[#5E5852] leading-relaxed max-w-md">
              Receive quiet dispatches on new handcrafted brassware, festive home styling guides, and seasonal collections.
            </p>
          </div>

          <div className="lg:col-span-7 lg:pl-8">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row sm:items-center gap-3 max-w-xl lg:ml-auto">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="flex-1 bg-transparent border-b border-[#1F1D1B] py-2.5 px-1 text-xs sm:text-sm text-[#1F1D1B] placeholder:text-[#5E5852]/70 focus:outline-none focus:border-[#9C6B3F] transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#1F1D1B] text-[#FFFFFF] text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-[#383430] transition-colors shrink-0"
              >
                Sign Up
              </button>
            </form>
            <div className="max-w-xl lg:ml-auto mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5E5852]">
              <span>
                By signing up, you agree to our{' '}
                <button
                  type="button"
                  onClick={() => setCurrentView('privacy-policy')}
                  className="underline hover:text-[#1F1D1B] transition-colors"
                >
                  Privacy Policy
                </button>
                .
              </span>
              {subscribed && (
                <span className="text-[#1F1D1B] font-medium">
                  Subscribed. Thank you for joining.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── 2. Clean 4-Column Navigation Architecture ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-10 py-8 sm:py-12">
          {/* Col 1: About Sajavat */}
          <div className="flex flex-col space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5E5852]">
              About
            </h3>
            <ul className="space-y-2.5 text-xs text-[#1F1D1B]">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('about')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Our Story
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('journal')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  The Journal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('care-guide')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Brass &amp; Candle Care
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('store-map')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Studio Locator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('contact')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Corporate &amp; Festive Gifting
                </button>
              </li>
            </ul>
          </div>

          {/* Col 2: Shop Collections */}
          <div className="flex flex-col space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5E5852]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-xs text-[#1F1D1B]">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('all')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  All Home Décor
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('diyas-candle-holders')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Diyas &amp; Candle Holders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('candles-fragrance')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Candles &amp; Fragrance
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('festive-decorations')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Festive Decorations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('home-accents')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Home Accents
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('table-decor')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Table Décor
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategory('gifts-hampers')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Gifts &amp; Hampers
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Help & Policies */}
          <div className="flex flex-col space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5E5852]">
              Help
            </h3>
            <ul className="space-y-2.5 text-xs text-[#1F1D1B]">
              <li>
                <button
                  type="button"
                  onClick={() => setIsOrderLookupOpen(true)}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('shipping-policy')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Shipping &amp; Payment
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('return-policy')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Returns &amp; Exchanges
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('faqs')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  FAQs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('terms-and-conditions')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Terms of Use
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('privacy-policy')}
                  className="hover:text-[#9C6B3F] transition-colors text-left"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Connect */}
          <div className="flex flex-col space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5E5852]">
              Connect
            </h3>
            <div className="space-y-2 text-xs text-[#1F1D1B]">
              <a
                href="mailto:concierge@sajavat.com"
                className="block hover:text-[#9C6B3F] transition-colors"
              >
                concierge@sajavat.com
              </a>
              <a
                href="tel:+919811234567"
                className="block hover:text-[#9C6B3F] transition-colors"
              >
                +91 98112 34567
              </a>
              <p className="text-[11px] text-[#5E5852] pt-1">
                Monday – Saturday, 10:00 AM – 7:00 PM IST
              </p>
              <address className="not-italic text-[11px] text-[#5E5852] leading-relaxed pt-1">
                14 Heritage Lane, Craft District<br />
                Moradabad, Uttar Pradesh 244001, India
              </address>
            </div>

            <div className="flex items-center gap-4 pt-3 text-xs text-[#1F1D1B]">
              <a
                href="https://www.instagram.com/sajavat.shop_/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sajavat on Instagram"
                className="hover:text-[#9C6B3F] transition-colors underline underline-offset-4"
              >
                Instagram
              </a>
              <a
                href="https://pinterest.com/sajavatatelier"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sajavat on Pinterest"
                className="hover:text-[#9C6B3F] transition-colors underline underline-offset-4"
              >
                Pinterest
              </a>
              <a
                href="https://wa.me/919811234567"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact Sajavat on WhatsApp"
                className="hover:text-[#9C6B3F] transition-colors underline underline-offset-4"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* ── 3. Quiet Minimalist Bottom Bar ── */}
        <div className="pt-6 border-t border-[#D8D1C7] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#5E5852]">
          <span>
            <span
              onClick={() => {
                window.location.hash = '#admin';
                setCurrentView('cms');
              }}
              className="cursor-default"
              title="Sajavat"
              aria-label="Staff Portal Access"
            >
              ©
            </span>{' '}
            {new Date().getFullYear()} Sajavat Decor LLP. All rights reserved.
          </span>

          <span className="tracking-wide">
            Prepaid Store · UPI · Visa · MasterCard · NetBanking
          </span>
        </div>
      </div>
    </footer>
  );
};
