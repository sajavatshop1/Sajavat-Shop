import React from 'react';
import { SajavatLogo } from './SajavatLogo';
import { useScrollRevealAll } from '../hooks/useScrollReveal';

export type SupportPageSlug =
  | 'contact'
  | 'care-guide'
  | 'shipping-delivery'
  | 'transit-breakage'
  | 'faqs';

interface SupportPageShellProps {
  activeSlug: SupportPageSlug;
  setCurrentView: (view: string) => void;
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  children: React.ReactNode;
}

const SUPPORT_NAV_ITEMS: Array<{ view: SupportPageSlug; label: string }> = [
  { view: 'contact', label: 'Contact Us' },
  { view: 'care-guide', label: 'Care Guide' },
  { view: 'shipping-delivery', label: 'Shipping & Delivery' },
  { view: 'transit-breakage', label: 'Transit & Breakage' },
  { view: 'faqs', label: 'FAQs' }
];

export const SupportPageShell: React.FC<SupportPageShellProps> = ({
  activeSlug,
  setCurrentView,
  eyebrow = 'Atelier Concierge',
  heading = 'We Are Here to Assist You',
  subtitle = 'For styling guidance, festive curations, custom gifting, or order inquiries, reach out to our team.',
  children
}) => {
  const revealRef = useScrollRevealAll();

  return (
    <div ref={revealRef} className="min-h-screen bg-[#FFFFFF] pt-6 sm:pt-10 pb-24 text-[#1F1D1B]">
      {/* Editorial Header Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8 sm:mb-12">
        <div className="mb-4 flex justify-center">
          <SajavatLogo variant="badge" size="md" showTagline={false} />
        </div>
        <span className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[#9C6B3F] block mb-2">
          {eyebrow}
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#1F1D1B] mb-3 leading-tight">
          {heading}
        </h1>
        <p className="text-sm sm:text-base text-[#5E5852] max-w-xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Clean Minimalist Navigation Pills (Separate Pages & Slugs) */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-10">
        <nav
          aria-label="Customer Care Pages"
          className="flex items-center justify-start sm:justify-center overflow-x-auto no-scrollbar gap-1 sm:gap-2 p-1.5 bg-[#F5EFE6] rounded-full border border-[#E8DFD5] max-w-fit mx-auto"
        >
          {SUPPORT_NAV_ITEMS.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => setCurrentView(item.view)}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs font-medium tracking-wide transition-all whitespace-nowrap cursor-pointer ${
                activeSlug === item.view
                  ? 'bg-[#1F1D1B] text-white'
                  : 'text-[#5E5852] hover:text-[#1F1D1B] hover:bg-white/60'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
};
