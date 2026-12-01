import React from 'react';
import { useScrollRevealAll } from '../hooks/useScrollReveal';

export type PolicyType =
  | 'shipping-policy'
  | 'return-policy'
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'faqs';

interface PolicyPageProps {
  type: PolicyType;
  setCurrentView: (view: string) => void;
  onSelectCategory: (cat: string) => void;
  freeShippingThreshold?: number;
}

export const PolicyPage: React.FC<PolicyPageProps> = ({
  type,
  setCurrentView,
  onSelectCategory,
  freeShippingThreshold = 2999
}) => {
  const thresholdFormatted = freeShippingThreshold.toLocaleString('en-IN');

  const metaByType: Record<
    PolicyType,
    { eyebrow: string; h1: string; intro: string }
  > = {
    'shipping-policy': {
      eyebrow: 'Pan-India Delivery',
      h1: 'Shipping & Delivery Policy',
      intro:
        'Every Sajavat home décor piece is packed in multi-layer protective cushioning and dispatched from our studio with tracked pan-India delivery.'
    },
    'return-policy': {
      eyebrow: 'Customer Assurance',
      h1: 'Return, Exchange & Transit Damage Policy',
      intro:
        'We inspect every brass diya, candle, marble platter, and festive accent before dispatch and stand behind safe delivery across India.'
    },
    'privacy-policy': {
      eyebrow: 'Data Protection & Cookies',
      h1: 'Privacy Policy',
      intro:
        'How Sajavat Decor LLP (sajavat.shop) collects, uses, and safeguards your personal information when you browse or place an order.'
    },
    'terms-and-conditions': {
      eyebrow: 'Terms of Sale & Use',
      h1: 'Terms & Conditions',
      intro:
        'Please review the terms governing purchases, pricing, handcrafted product variations, and use of sajavat.shop.'
    },
    faqs: {
      eyebrow: 'Answers & Guidance',
      h1: 'Frequently Asked Questions — Home Décor, Brass Care & Shipping',
      intro:
        'Direct, practical answers to common questions about decorating Indian homes, caring for brassware and soy candles, gifting, and pan-India delivery.'
    }
  };

  const policyRevealRef = useScrollRevealAll();
  const current = metaByType[type];

  return (
    <div ref={policyRevealRef} className="w-full bg-[#FFFFFF] text-[#1F1D1B]">
      {/* Breadcrumb & Header */}
      <section className="w-full border-b border-[#E5E5E5] bg-[#FAFAFA] px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#737373] mb-4"
          >
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="hover:text-[#1F1D1B] transition-colors"
            >
              Home
            </button>
            <span>/</span>
            <span className="text-[#1F1D1B] font-semibold">{current.h1}</span>
          </nav>

          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1F1D1B] block mb-2">
            {current.eyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1F1D1B] leading-tight mb-3">
            {current.h1}
          </h1>
          <p className="text-sm sm:text-base text-[#525252] leading-relaxed">
            {current.intro}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-sm text-[#404040] leading-relaxed">
        {type === 'shipping-policy' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 border border-[#E5E5E5] bg-[#FAFAFA]">
                <h2 className="font-serif text-lg text-[#1F1D1B] mb-1">Free Shipping Threshold</h2>
                <p className="text-xs font-semibold text-[#1F1D1B] mb-2">
                  Complimentary above ₹{thresholdFormatted}
                </p>
                <p className="text-xs text-[#525252]">
                  Orders below ₹{thresholdFormatted} incur a flat ₹150 standard pan-India shipping fee.
                </p>
              </div>
              <div className="p-5 border border-[#E5E5E5] bg-[#FAFAFA]">
                <h2 className="font-serif text-lg text-[#1F1D1B] mb-1">Metro &amp; Tier-1 Cities</h2>
                <p className="text-xs font-semibold text-[#1F1D1B] mb-2">2 – 4 Business Days</p>
                <p className="text-xs text-[#525252]">
                  Delhi NCR, Mumbai, Bengaluru, Chennai, Hyderabad, Kolkata, Pune, and Ahmedabad.
                </p>
              </div>
              <div className="p-5 border border-[#E5E5E5] bg-[#FAFAFA]">
                <h2 className="font-serif text-lg text-[#1F1D1B] mb-1">Rest of India</h2>
                <p className="text-xs font-semibold text-[#1F1D1B] mb-2">4 – 6 Business Days</p>
                <p className="text-xs text-[#525252]">
                  Tracked surface and air courier delivery across serviceable Indian PIN codes.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#1F1D1B]">Dispatch &amp; Protective Packaging</h2>
              <p>
                In-stock orders are inspected, wrapped in 5-ply honeycomb Kraft paper and biodegradable cushioning, and dispatched within 24–48 business hours. Tracking details are shared via email and SMS once your parcel leaves our facility.
              </p>
              <h2 className="font-serif text-2xl text-[#1F1D1B]">Order Tracking &amp; Delivery Support</h2>
              <p>
                If your parcel is delayed or arrives with outer packaging damage, please reach out to{' '}
                <a href="mailto:concierge@sajavat.com" className="text-[#1F1D1B] underline">
                  concierge@sajavat.com
                </a>{' '}
                or call +91 98112 34567 (Mon–Sat, 10:00 AM–7:00 PM IST).
              </p>
            </div>
          </>
        )}

        {type === 'return-policy' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">
                7-Day Transit Damage &amp; Incorrect Item Replacement
              </h2>
              <p>
                If an item arrives damaged in transit or differs from what you ordered, notify us within 7 days of delivery with clear photographs of the outer box and product at{' '}
                <a href="mailto:concierge@sajavat.com" className="text-[#1F1D1B] underline">
                  concierge@sajavat.com
                </a>
                . Once verified, we arrange a complimentary replacement or full refund to your original payment method within 5–7 business days.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">
                Unused Returns &amp; Exchanges
              </h2>
              <p>
                Unused home décor items in original, unopened packaging may be requested for exchange within 7 days of delivery. Return shipping for non-damaged preference exchanges is coordinated by our team with pickup availability checked by PIN code.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">
                Natural Handcrafted Variations &amp; Custom Orders
              </h2>
              <p>
                Subtle hammer marks, natural marble veining, and minor tonal differences on solid brass and terracotta are intrinsic to artisanal craftsmanship and are not manufacturing defects. Customised or bulk corporate gift orders are non-returnable unless damaged during transit.
              </p>
            </div>
          </div>
        )}

        {type === 'privacy-policy' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">Information We Collect</h2>
              <p>
                When you place an order or contact Sajavat, we collect only the details necessary to fulfil your purchase and provide support: your name, shipping address, email address, phone number, and order history.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">Payment Security</h2>
              <p>
                All checkout transactions are encrypted via HTTPS/TLS. Card, UPI, and NetBanking credentials are processed directly by authorised payment gateways and are never stored on Sajavat servers.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">Cookies &amp; Local Storage</h2>
              <p>
                We use essential browser storage and cookies to preserve your shopping bag, wishlist, and checkout session. You can clear cookies in your browser settings at any time.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">Contact for Privacy Requests</h2>
              <p>
                To request access, correction, or deletion of your order contact data, email{' '}
                <a href="mailto:concierge@sajavat.com" className="text-[#1F1D1B] underline">
                  concierge@sajavat.com
                </a>
                .
              </p>
            </div>
          </div>
        )}

        {type === 'terms-and-conditions' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">Pricing &amp; Availability</h2>
              <p>
                All prices on sajavat.shop are listed in Indian Rupees (INR). Product availability is updated regularly; if an item becomes unavailable after an order is placed, our team will notify you promptly and process a full refund.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">Handcrafted Product Characteristics</h2>
              <p>
                Our brass diyas, censers, marble platters, and candles are produced in small batches. Slight variations in finish, grain, or weight reflect authentic manual finishing.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-2xl text-[#1F1D1B] mb-2">Intellectual Property &amp; Governing Law</h2>
              <p>
                All website copy, product photography, brand marks, and designs belong to Sajavat Decor LLP. These terms are governed by the laws of India.
              </p>
            </div>
          </div>
        )}

        {type === 'faqs' && (
          <div className="space-y-4">
            {[
              {
                q: 'How to decorate a living room on a budget?',
                a: 'Focus on two or three high-impact accents rather than cluttering every surface: pair a marble or brass serving tray on the coffee table with a scented soy candle and a brass matchbox sleeve, and add warm evening lighting with a pair of brass diyas.'
              },
              {
                q: 'What are the best home decoration items for Indian homes?',
                a: 'Handcrafted solid brass diyas, scented soy or beeswax candles, marble & brass inlay serving platters, hand-beaten brass coasters, and festive door torans work seamlessly across both modern apartments and traditional homes.'
              },
              {
                q: 'How to decorate a home for festivals like Diwali?',
                a: 'Start at the entrance with a marigold & brass toran and a pair of terracotta or brass diyas, add a carved hanging bell in the foyer or mandir, and layer unscented/botanical tealights or beeswax votives across side tables for warm, soot-free glow.'
              },
              {
                q: 'How to choose decorative candles for your home?',
                a: 'Look for 100% soy wax or pure beeswax with unbleached cotton wicks for a cleaner burn. Floral and woody fragrances like gulab, chandan (sandalwood), and mogra complement Indian interiors without overpowering dining spaces.'
              },
              {
                q: 'How to decorate a small home without visual clutter?',
                a: 'Use vertical accents like hanging brass bells, compact tealight clusters on existing trays, and multi-purpose decorative pieces such as a marble serving platter that doubles as a centrepiece.'
              },
              {
                q: 'What decorative items make good gifts?',
                a: 'Curated celebration boxes like The Ananda Celebration Gift Box, hand-beaten brass coaster sets, ceramic scented candles, and engraved brass accessories make thoughtful, reusable gifts for housewarmings, weddings, and Diwali.'
              }
            ].map((item, idx) => (
              <details
                key={idx}
                open={idx < 2}
                className="border border-[#E5E5E5] bg-[#FAFAFA] p-5"
              >
                <summary className="cursor-pointer font-serif text-lg text-[#1F1D1B] list-none flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <span className="text-[#1F1D1B] text-sm font-sans">+</span>
                </summary>
                <p className="mt-3 text-sm text-[#525252] leading-relaxed">{item.a}</p>
              </details>
            ))}

            <div className="pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="px-5 py-2.5 bg-[#1F1D1B] text-white text-xs uppercase tracking-wider font-semibold"
              >
                Explore All Products
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('journal')}
                className="px-5 py-2.5 border border-[#1F1D1B] text-[#1F1D1B] text-xs uppercase tracking-wider font-semibold hover:bg-[#1F1D1B] hover:text-white transition-colors"
              >
                Read Styling Guides
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
