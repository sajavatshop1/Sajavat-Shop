import React from 'react';
import { SupportPageShell } from '../components/SupportPageShell';

interface CareGuidePageProps {
  setCurrentView: (view: string) => void;
}

export const CareGuidePage: React.FC<CareGuidePageProps> = ({ setCurrentView }) => {
  return (
    <SupportPageShell
      activeSlug="care-guide"
      setCurrentView={setCurrentView}
      eyebrow="Heirloom Care"
      heading="Brass & Botanical Candle Care Guide"
      subtitle="Preserve the living patina of virgin bell-metal and ensure a clean, soot-free memory burn for every soy wax candle."
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white rounded-none border border-[#D8D1C7] p-5 sm:p-12">
          <span className="text-xs font-semibold tracking-widest uppercase text-[#1F1D1B] block mb-2">
            Heirloom Longevity
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-4">
            The Sacred Care of Virgin Bell-Metal &amp; Cast Brass
          </h2>
          <p className="text-sm text-[#5E5852] leading-relaxed mb-8">
            Pure Indian brass is alive. Over weeks of burning oils and exposure to festive air, it naturally gathers a gentle golden oxidation known as patina. To preserve or revive its mirror-gold brilliance, we honor ancient organic rituals rather than abrasive synthetic chemicals.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#D8D1C7]">
            <div className="bg-[#FFFFFF] p-5 rounded-none border border-[#D8D1C7]">
              <div className="flex items-center gap-2 mb-2 text-[#1F1D1B] font-semibold text-sm">
                <span className="material-symbols-outlined text-[20px]">spa</span>
                <span>The Organic Tamarind Ritual</span>
              </div>
              <p className="text-xs text-[#5E5852] leading-relaxed">
                Knead soaked wet tamarind pulp with a pinch of rock salt. Gently rub across the chiseled engravings of your urli or diya. Allow it to sit for 3 minutes, then rinse with lukewarm water and buff dry immediately with a clean flannel cloth.
              </p>
            </div>

            <div className="bg-[#FFFFFF] p-5 rounded-none border border-[#D8D1C7]">
              <div className="flex items-center gap-2 mb-2 text-[#1F1D1B] font-semibold text-sm">
                <span className="material-symbols-outlined text-[20px]">warning</span>
                <span>What to Strictly Avoid</span>
              </div>
              <p className="text-xs text-[#5E5852] leading-relaxed">
                Never use steel wool, abrasive scouring pads, or dishwasher cycles. Avoid chlorine bleach or harsh industrial toilet cleaners, which cause irreversible pitting and strip the protective lacquer finish.
              </p>
            </div>
          </div>
        </div>

        {/* Candle Care */}
        <div className="bg-white rounded-none border border-[#D8D1C7] p-5 sm:p-12">
          <span className="text-xs font-semibold tracking-widest uppercase text-[#9C6B3F] block mb-2">
            Botanical Living
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-4">
            Memory Burn &amp; Candle Care
          </h2>
          <div className="space-y-4 text-sm text-[#5E5852] leading-relaxed">
            <p>
              Our candles are poured with 100% farm-sourced cold-pressed soy wax and unbleached cotton wicks. Soy wax has a &ldquo;memory&rdquo; that dictates every subsequent burn.
            </p>
            <ul className="space-y-3 list-disc pl-5 text-xs text-[#5E5852]">
              <li>
                <strong className="text-[#1F1D1B]">The First Burn is Crucial:</strong> On your first lighting, allow the candle to burn for 2 to 3 consecutive hours until the wax pool liquefies completely to the edges of the jar. This prevents tunneling.
              </li>
              <li>
                <strong className="text-[#1F1D1B]">Trim the Wick:</strong> Always trim the charred wick tip to approximately 5mm before re-lighting. This ensures a clean, steady flame and zero dark soot on your walls or brass lanterns.
              </li>
              <li>
                <strong className="text-[#1F1D1B]">Extinguishing with Dignity:</strong> Snuff the flame using a bell snuffer or dip the wick gently into the liquid wax pool with a tool before straightening it, preventing lingering smoke in your sacred prayer room.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </SupportPageShell>
  );
};
