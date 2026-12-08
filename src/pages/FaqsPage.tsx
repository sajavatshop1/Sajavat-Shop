import React from 'react';
import { SupportPageShell } from '../components/SupportPageShell';

interface FaqsPageProps {
  setCurrentView: (view: string) => void;
}

const FAQS = [
  {
    q: 'Are Sajavat brass items made from solid virgin brass?',
    a: 'Yes, 100%. We never dilute our bell-metal with cheap scrap aluminum or thin sheet metal. Our urlis and diyas are heavy, solid castings sculpted using the traditional lost-wax or sand-casting techniques in Moradabad.'
  },
  {
    q: 'Can I request customized corporate gift hampers for Diwali or weddings?',
    a: 'Certainly! Our atelier curates bespoke velvet-lined wooden gift boxes with custom laser engravings, brass thalis, hand-dipped saffron incense, and personalized handwritten calligraphy notes. Minimum order quantity is 25 sets.'
  },
  {
    q: 'Do you offer Cash on Delivery (COD)?',
    a: 'Sajavat currently operates as a prepaid-only online store and does not offer Cash on Delivery. Completing your order via UPI, Visa/MasterCard, or NetBanking allows us to pack and dispatch your order promptly with tracked delivery.'
  },
  {
    q: 'Are your botanical candles safe for children and pets?',
    a: 'Our candles are free from petroleum paraffin, synthetic phthalates, lead wicks, and synthetic dyes. They burn clean with non-toxic soy wax and therapeutic-grade botanical oils.'
  },
  {
    q: 'How can I track my order once it ships?',
    a: 'As soon as your shipment is dispatched, you will receive an SMS and email with live tracking details. You can also click "Track Order" in the footer or top navigation at any time to enter your order number.'
  }
];

export const FaqsPage: React.FC<FaqsPageProps> = ({ setCurrentView }) => {
  return (
    <SupportPageShell
      activeSlug="faqs"
      setCurrentView={setCurrentView}
      eyebrow="Frequently Asked Questions"
      heading="Questions & Atelier Answers"
      subtitle="Everything you need to know about our solid virgin brassware, soy candles, corporate gifting, and tracked delivery."
    >
      <div className="max-w-4xl mx-auto space-y-4">
        {FAQS.map((faq, i) => (
          <details
            key={i}
            className="group bg-white rounded-none border border-[#D8D1C7] p-5 transition-all"
          >
            <summary className="font-serif text-base text-[#1F1D1B] cursor-pointer flex items-center justify-between list-none font-medium">
              <span>{faq.q}</span>
              <span className="material-symbols-outlined text-[20px] text-[#1F1D1B] group-open:rotate-180 transition-transform">
                expand_more
              </span>
            </summary>
            <p className="text-xs sm:text-sm text-[#5E5852] mt-3 pt-3 border-t border-[#D8D1C7] leading-relaxed">
              {faq.a}
            </p>
          </details>
        ))}
      </div>
    </SupportPageShell>
  );
};
