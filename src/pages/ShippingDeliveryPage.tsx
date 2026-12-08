import React from 'react';
import { SupportPageShell } from '../components/SupportPageShell';

interface ShippingDeliveryPageProps {
  setCurrentView: (view: string) => void;
}

export const ShippingDeliveryPage: React.FC<ShippingDeliveryPageProps> = ({ setCurrentView }) => {
  return (
    <SupportPageShell
      activeSlug="shipping-delivery"
      setCurrentView={setCurrentView}
      eyebrow="Pan-India Logistics"
      heading="Shipping & Delivery Timelines"
      subtitle="Shock-proof 5-ply kraft packaging and tracked priority dispatch across 28,000+ Indian PIN codes."
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-none border border-[#D8D1C7] p-5 sm:p-12">
          <span className="text-xs font-semibold tracking-widest uppercase text-[#1F1D1B] block mb-2">
            Pan-India Logistics
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-4">
            Festive Shipping &amp; White-Glove Packaging
          </h2>
          <p className="text-sm text-[#5E5852] leading-relaxed mb-6">
            We understand the reverence of festive preparations. Every heirloom parcel leaves our Jaipur and Moradabad studios cushioned in 5-ply shock-absorbing honeycomb Kraft paper and biodegradable cornstarch peanuts.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-[#D8D1C7]">
            <div className="p-4 bg-[#FFFFFF] rounded-none border border-[#D8D1C7]">
              <strong className="text-[#1F1D1B] font-serif block text-sm mb-1">Metros &amp; Tier 1</strong>
              <span className="text-xs text-[#1F1D1B] font-semibold block mb-2">2 – 4 Business Days</span>
              <p className="text-[11px] text-[#5E5852]">Delhi NCR, Mumbai, Bengaluru, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad.</p>
            </div>

            <div className="p-4 bg-[#FFFFFF] rounded-none border border-[#D8D1C7]">
              <strong className="text-[#1F1D1B] font-serif block text-sm mb-1">Rest of India</strong>
              <span className="text-xs text-[#1F1D1B] font-semibold block mb-2">4 – 6 Business Days</span>
              <p className="text-[11px] text-[#5E5852]">Covering over 28,000 PIN codes via Bluedart Apex and Delhivery Priority Surface.</p>
            </div>

            <div className="p-4 bg-[#FFFFFF] rounded-none border border-[#D8D1C7]">
              <strong className="text-[#1F1D1B] font-serif block text-sm mb-1">Complimentary Shipping</strong>
              <span className="text-xs text-[#1F1D1B] font-semibold block mb-2">All Orders Over ₹2,999</span>
              <p className="text-[11px] text-[#5E5852]">Orders under ₹2,999 incur a flat nominal courier charge of ₹150 pan-India.</p>
            </div>
          </div>
        </div>
      </div>
    </SupportPageShell>
  );
};
