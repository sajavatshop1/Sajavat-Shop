import React from 'react';
import { SupportPageShell } from '../components/SupportPageShell';

interface TransitBreakagePageProps {
  setCurrentView: (view: string) => void;
}

export const TransitBreakagePage: React.FC<TransitBreakagePageProps> = ({ setCurrentView }) => {
  return (
    <SupportPageShell
      activeSlug="transit-breakage"
      setCurrentView={setCurrentView}
      eyebrow="Peace of Mind"
      heading="Transit Safety & Damage Protection"
      subtitle="Every handcrafted brass urli, diya, and décor heirloom is insured in transit with priority concierge support."
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-none border border-[#D8D1C7] p-5 sm:p-12">
          <span className="text-xs font-semibold tracking-widest uppercase text-[#1F1D1B] block mb-2">
            Peace of Mind
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-4">
            Transit Safety &amp; Damage Protection
          </h2>
          <p className="text-sm text-[#5E5852] leading-relaxed mb-6">
            Every artisanal brass urli, diya, and handcrafted décor heirloom is securely packed in reinforced, damage-resistant materials. In the rare event of transit mishandling, our concierge handles it with immediate priority.
          </p>

          <div className="space-y-4 text-xs sm:text-sm text-[#5E5852]">
            <div className="p-4 bg-[#FFFFFF] rounded-none border border-[#D8D1C7]">
              <strong className="text-[#1F1D1B] block mb-1">1. Transit Damage or Breakage Assistance</strong>
              <p className="text-xs leading-relaxed">
                If any artifact arrives with transit damage, simply WhatsApp or email our concierge upon delivery with photographs of the packaging and affected piece. Our team will verify and resolve it promptly with white-glove support.
              </p>
            </div>

            <div className="p-4 bg-[#FFFFFF] rounded-none border border-[#D8D1C7]">
              <strong className="text-[#1F1D1B] block mb-1">2. Handcrafted Variations are Natural</strong>
              <p className="text-xs leading-relaxed">
                Please note that slight hammer marks, chiseled indentations, and subtle tonal nuances on virgin brass are the authentic signatures of hand-casting by our master guild craftsmen, rather than industrial defects.
              </p>
            </div>

            <div className="p-4 bg-[#FFFFFF] rounded-none border border-[#D8D1C7]">
              <strong className="text-[#1F1D1B] block mb-1">3. Custom &amp; Bespoke Engravings</strong>
              <p className="text-xs leading-relaxed">
                Customized bulk orders, corporate engraved pieces, or bespoke wedding favors are non-returnable once crafted, except in cases of transit damage.
              </p>
            </div>
          </div>
        </div>
      </div>
    </SupportPageShell>
  );
};
