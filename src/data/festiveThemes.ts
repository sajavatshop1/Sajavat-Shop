import {
  FestiveElementConfig,
  FestiveParticleType,
  FestivePlacementSettings,
  FestivePresetLevel,
  FestiveThemeConfig,
  FestiveThemeRecord
} from '../types';

export const DEFAULT_PLACEMENTS: FestivePlacementSettings = {
  header: true,
  navbar: false,
  hero: true,
  banners: true,
  productImages: false,
  productListings: false,
  productDetails: false,
  sectionCorners: true,
  footer: true,
  backgroundOverlay: false
};

export function applyIntensityPreset(
  config: FestiveThemeConfig,
  preset: FestivePresetLevel
): FestiveThemeConfig {
  if (preset === 'minimal') {
    return {
      ...config,
      preset,
      particleDensity: 22,
      animationSpeed: 0.8,
      decorationSize: 0.85,
      opacity: 0.65,
      intensity: 30,
      mobileParticleScale: 0.35
    };
  }
  if (preset === 'festive') {
    return {
      ...config,
      preset,
      particleDensity: 80,
      animationSpeed: 1.15,
      decorationSize: 1.15,
      opacity: 0.95,
      intensity: 90,
      mobileParticleScale: 0.55
    };
  }
  return {
    ...config,
    preset: 'balanced',
    particleDensity: 45,
    animationSpeed: 1.0,
    decorationSize: 1.0,
    opacity: 0.85,
    intensity: 60,
    mobileParticleScale: 0.45
  };
}

interface FestivalSeedSpec {
  id: string;
  name: string;
  tagline: string;
  accentColor: string;
  secondaryColor: string;
  recurrenceType: 'fixed' | 'lunar';
  particleType: FestiveParticleType;
  elements: FestiveElementConfig[];
  placements?: Partial<FestivePlacementSettings>;
  priority?: number;
}

const SPECS: FestivalSeedSpec[] = [
  {
    id: 'lohri',
    name: 'Lohri',
    tagline: 'Warm harvest bonfire, glowing embers, golden wheat & dhol',
    accentColor: '#C2590A',
    secondaryColor: '#D4AF37',
    recurrenceType: 'fixed',
    particleType: 'embers',
    elements: [
      { id: 'el-bonfire', label: 'Harvest Bonfire', kind: 'bonfire', enabled: true, position: 'bottom-left' },
      { id: 'el-wheat', label: 'Wheat Stalks & Dhol', kind: 'wheat_dhol', enabled: true, position: 'top-right' }
    ]
  },
  {
    id: 'makar-sankranti',
    name: 'Makar Sankranti',
    tagline: 'Gently floating kites and festive sky motifs',
    accentColor: '#D97706',
    secondaryColor: '#800020',
    recurrenceType: 'fixed',
    particleType: 'golden_sparkles',
    elements: [
      { id: 'el-kites-1', label: 'Floating Kites', kind: 'kites', enabled: true, position: 'top-right' },
      { id: 'el-kites-2', label: 'Corner Kite String', kind: 'kites', enabled: true, position: 'top-left' }
    ]
  },
  {
    id: 'republic-day',
    name: 'Republic Day',
    tagline: 'Minimal tricolour ribbons & Ashoka Chakra motifs',
    accentColor: '#FF9933',
    secondaryColor: '#138808',
    recurrenceType: 'fixed',
    particleType: 'none',
    elements: [
      { id: 'el-ribbon', label: 'Tricolour Ribbon', kind: 'tricolour_ribbon', enabled: true, position: 'top-strip' },
      { id: 'el-chakra', label: 'Ashoka Chakra Crest', kind: 'chakra', enabled: true, position: 'top-right' }
    ]
  },
  {
    id: 'basant-panchami',
    name: 'Basant Panchami',
    tagline: 'Yellow blossoms, floral corners & veena motifs',
    accentColor: '#EAB308',
    secondaryColor: '#9C6B3F',
    recurrenceType: 'lunar',
    particleType: 'petals_yellow',
    elements: [
      { id: 'el-veena', label: 'Veena & Blossoms', kind: 'veena_floral', enabled: true, position: 'bottom-right' },
      { id: 'el-toran', label: 'Marigold Corner', kind: 'toran', enabled: true, position: 'top-strip' }
    ]
  },
  {
    id: 'maha-shivratri',
    name: 'Maha Shivratri',
    tagline: 'Temple bells, trishul, damru & bel leaves',
    accentColor: '#6E1B2A',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'golden_sparkles',
    elements: [
      { id: 'el-trishul', label: 'Trishul & Bel Leaves', kind: 'trishul_bell', enabled: true, position: 'top-left' },
      { id: 'el-diya', label: 'Sacred Diya', kind: 'diya', enabled: true, position: 'bottom-right' }
    ]
  },
  {
    id: 'holi',
    name: 'Holi',
    tagline: 'Soft animated gulal particles along section edges',
    accentColor: '#C026D3',
    secondaryColor: '#F59E0B',
    recurrenceType: 'lunar',
    particleType: 'gulal_edges',
    elements: [
      { id: 'el-gulal-tl', label: 'Edge Gulal Accent', kind: 'sparkle_crest', enabled: true, position: 'top-left' },
      { id: 'el-gulal-br', label: 'Festive Corner Motifs', kind: 'sparkle_crest', enabled: true, position: 'bottom-right' }
    ],
    placements: { productImages: false, backgroundOverlay: false }
  },
  {
    id: 'chaitra-navratri',
    name: 'Chaitra Navratri',
    tagline: 'Marigold garlands, sacred kalash & glowing diyas',
    accentColor: '#D97706',
    secondaryColor: '#800020',
    recurrenceType: 'lunar',
    particleType: 'petals_marigold',
    elements: [
      { id: 'el-toran', label: 'Marigold Garland', kind: 'toran', enabled: true, position: 'top-strip' },
      { id: 'el-kalash', label: 'Sacred Kalash', kind: 'kalash', enabled: true, position: 'bottom-left' },
      { id: 'el-diya', label: 'Glowing Diya', kind: 'diya', enabled: true, position: 'bottom-right' }
    ]
  },
  {
    id: 'ram-navami',
    name: 'Ram Navami',
    tagline: 'Lotus flowers, saffron flags & sacred diyas',
    accentColor: '#EA580C',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'petals_marigold',
    elements: [
      { id: 'el-lotus', label: 'Lotus & Saffron Flag', kind: 'lotus_saffron', enabled: true, position: 'top-right' },
      { id: 'el-diya', label: 'Glowing Diya', kind: 'diya', enabled: true, position: 'bottom-left' }
    ]
  },
  {
    id: 'eid',
    name: 'Eid',
    tagline: 'Crescent moons, hanging lanterns & golden stars',
    accentColor: '#D4AF37',
    secondaryColor: '#1E3A5F',
    recurrenceType: 'lunar',
    particleType: 'stars',
    elements: [
      { id: 'el-crescent', label: 'Crescent & Lantern', kind: 'crescent_lantern', enabled: true, position: 'top-right' },
      { id: 'el-lantern-l', label: 'Hanging Lantern', kind: 'crescent_lantern', enabled: true, position: 'top-left' }
    ]
  },
  {
    id: 'baisakhi',
    name: 'Baisakhi',
    tagline: 'Golden wheat stalks, dhol & spring florals',
    accentColor: '#CA8A04',
    secondaryColor: '#800020',
    recurrenceType: 'fixed',
    particleType: 'petals_yellow',
    elements: [
      { id: 'el-wheat', label: 'Wheat & Dhol', kind: 'wheat_dhol', enabled: true, position: 'bottom-left' },
      { id: 'el-toran', label: 'Floral Header Accent', kind: 'toran', enabled: true, position: 'top-strip' }
    ]
  },
  {
    id: 'independence-day',
    name: 'Independence Day',
    tagline: 'Subtle tricolour ribbons & patriotic crest',
    accentColor: '#FF9933',
    secondaryColor: '#138808',
    recurrenceType: 'fixed',
    particleType: 'none',
    elements: [
      { id: 'el-ribbon', label: 'Tricolour Ribbon', kind: 'tricolour_ribbon', enabled: true, position: 'top-strip' },
      { id: 'el-chakra', label: 'Heritage Chakra', kind: 'chakra', enabled: true, position: 'top-left' }
    ]
  },
  {
    id: 'raksha-bandhan',
    name: 'Raksha Bandhan',
    tagline: 'Handcrafted rakhi illustrations, silk threads & florals',
    accentColor: '#991B1B',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'petals_marigold',
    elements: [
      { id: 'el-rakhi', label: 'Rakhi & Silk Thread', kind: 'rakhi_thread', enabled: true, position: 'top-right' },
      { id: 'el-kalash', label: 'Festive Thali Accent', kind: 'kalash', enabled: true, position: 'bottom-left' }
    ]
  },
  {
    id: 'janmashtami',
    name: 'Janmashtami',
    tagline: 'Peacock feathers, flutes, matki & falling petals',
    accentColor: '#0F766E',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'petals_yellow',
    elements: [
      { id: 'el-peacock', label: 'Peacock Feather & Flute', kind: 'peacock_flute', enabled: true, position: 'top-right' },
      { id: 'el-diya', label: 'Temple Diya', kind: 'diya', enabled: true, position: 'bottom-left' }
    ]
  },
  {
    id: 'ganesh-chaturthi',
    name: 'Ganesh Chaturthi',
    tagline: 'Modak motifs, lotus blooms & marigold garlands',
    accentColor: '#C2410C',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'petals_marigold',
    elements: [
      { id: 'el-toran', label: 'Marigold Toran', kind: 'toran', enabled: true, position: 'top-strip' },
      { id: 'el-modak', label: 'Modak & Lotus', kind: 'modak_lotus', enabled: true, position: 'bottom-right' },
      { id: 'el-diya', label: 'Aarti Diya', kind: 'diya', enabled: true, position: 'bottom-left' }
    ]
  },
  {
    id: 'sharad-navratri',
    name: 'Sharad Navratri',
    tagline: 'Dandiya sticks, garba pots & warm festive lights',
    accentColor: '#800020',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'golden_sparkles',
    elements: [
      { id: 'el-lights', label: 'Festive Fairy Lights', kind: 'fairy_lights', enabled: true, position: 'top-strip' },
      { id: 'el-dandiya', label: 'Dandiya & Garba Pot', kind: 'dandiya_pots', enabled: true, position: 'bottom-right' }
    ]
  },
  {
    id: 'dussehra',
    name: 'Dussehra',
    tagline: 'Bow & arrow motifs, marigold accents & golden sparkles',
    accentColor: '#B45309',
    secondaryColor: '#800020',
    recurrenceType: 'lunar',
    particleType: 'golden_sparkles',
    elements: [
      { id: 'el-bow', label: 'Bow & Arrow Motif', kind: 'bow_arrow', enabled: true, position: 'top-right' },
      { id: 'el-toran', label: 'Marigold Garland', kind: 'toran', enabled: true, position: 'top-strip' }
    ]
  },
  {
    id: 'karwa-chauth',
    name: 'Karwa Chauth',
    tagline: 'Crescent moon, decorative chalni, kalash & puja thali',
    accentColor: '#991B1B',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'stars',
    elements: [
      { id: 'el-chalni', label: 'Moon & Chalni', kind: 'chalni_moon', enabled: true, position: 'top-right' },
      { id: 'el-kalash', label: 'Sacred Kalash', kind: 'kalash', enabled: true, position: 'bottom-left' }
    ]
  },
  {
    id: 'dhanteras',
    name: 'Dhanteras',
    tagline: 'Subtle golden coins, kalash & glowing brass diyas',
    accentColor: '#D4AF37',
    secondaryColor: '#800020',
    recurrenceType: 'lunar',
    particleType: 'coins',
    elements: [
      { id: 'el-kalash', label: 'Prosperity Kalash', kind: 'kalash', enabled: true, position: 'top-right' },
      { id: 'el-diya', label: 'Brass Diya', kind: 'diya', enabled: true, position: 'bottom-left' }
    ]
  },
  {
    id: 'diwali',
    name: 'Diwali',
    tagline: 'Glowing diyas, header fairy lights, marigold torans & rangoli',
    accentColor: '#D4AF37',
    secondaryColor: '#800020',
    recurrenceType: 'lunar',
    priority: 1,
    particleType: 'golden_sparkles',
    elements: [
      { id: 'el-lights', label: 'Header Fairy Lights', kind: 'fairy_lights', enabled: true, position: 'top-strip' },
      { id: 'el-toran', label: 'Marigold Toran', kind: 'toran', enabled: true, position: 'top-strip' },
      { id: 'el-diya-l', label: 'Corner Diya (Left)', kind: 'diya', enabled: true, position: 'bottom-left' },
      { id: 'el-diya-r', label: 'Corner Diya (Right)', kind: 'diya', enabled: true, position: 'bottom-right' },
      { id: 'el-rangoli', label: 'Subtle Rangoli Accent', kind: 'rangoli', enabled: true, position: 'top-right' }
    ]
  },
  {
    id: 'bhai-dooj',
    name: 'Bhai Dooj',
    tagline: 'Decorative puja thali, florals & glowing diyas',
    accentColor: '#9C6B3F',
    secondaryColor: '#800020',
    recurrenceType: 'lunar',
    particleType: 'petals_marigold',
    elements: [
      { id: 'el-kalash', label: 'Puja Thali & Kalash', kind: 'kalash', enabled: true, position: 'bottom-right' },
      { id: 'el-diya', label: 'Blessing Diya', kind: 'diya', enabled: true, position: 'bottom-left' }
    ]
  },
  {
    id: 'chhath-puja',
    name: 'Chhath Puja',
    tagline: 'Rising sun motifs, bamboo baskets & golden illumination',
    accentColor: '#EA580C',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'golden_sparkles',
    elements: [
      { id: 'el-sun', label: 'Rising Sun & Bamboo Basket', kind: 'sun_basket', enabled: true, position: 'top-right' },
      { id: 'el-diya', label: 'Riverbank Diya', kind: 'diya', enabled: true, position: 'bottom-left' }
    ]
  },
  {
    id: 'guru-nanak-jayanti',
    name: 'Guru Nanak Jayanti',
    tagline: 'Warm decorative lights, florals & golden sparkles',
    accentColor: '#D97706',
    secondaryColor: '#D4AF37',
    recurrenceType: 'lunar',
    particleType: 'golden_sparkles',
    elements: [
      { id: 'el-lights', label: 'Warm Illumination Lights', kind: 'fairy_lights', enabled: true, position: 'top-strip' },
      { id: 'el-crest', label: 'Floral Golden Crest', kind: 'sparkle_crest', enabled: true, position: 'bottom-right' }
    ]
  },
  {
    id: 'christmas',
    name: 'Christmas',
    tagline: 'Gentle snowfall, pine & holly branches, bells & warm fairy lights',
    accentColor: '#991B1B',
    secondaryColor: '#166534',
    recurrenceType: 'fixed',
    priority: 2,
    particleType: 'snowfall',
    elements: [
      { id: 'el-lights', label: 'Warm Fairy Lights', kind: 'fairy_lights', enabled: true, position: 'top-strip' },
      { id: 'el-santa', label: 'Santa Hat & Christmas Bell', kind: 'santa_hat_bell', enabled: true, position: 'top-right' },
      { id: 'el-pine', label: 'Pine Branches & Holly', kind: 'pine_holly', enabled: true, position: 'bottom-left' }
    ],
    placements: { productImages: true, hero: true, banners: true, header: true }
  },
  {
    id: 'new-year',
    name: 'New Year',
    tagline: 'Elegant golden confetti & celebratory sparkles',
    accentColor: '#D4AF37',
    secondaryColor: '#1F1D1B',
    recurrenceType: 'fixed',
    priority: 3,
    particleType: 'confetti_gold',
    elements: [
      { id: 'el-crest-r', label: 'Golden Sparkle Crest', kind: 'sparkle_crest', enabled: true, position: 'top-right' },
      { id: 'el-lights', label: 'Celebration Fairy Lights', kind: 'fairy_lights', enabled: true, position: 'top-strip' }
    ]
  }
];

export const DEFAULT_FESTIVE_THEMES: FestiveThemeRecord[] = SPECS.map((s, idx) => ({
  id: s.id,
  name: s.name,
  slug: s.id,
  isCustom: false,
  isActive: false,
  manualOverride: false,
  status: 'inactive',
  priority: s.priority ?? idx + 10,
  recurrenceType: s.recurrenceType,
  startDate: null,
  endDate: null,
  config: {
    tagline: s.tagline,
    accentColor: s.accentColor,
    secondaryColor: s.secondaryColor,
    preset: 'balanced',
    animationsEnabled: true,
    particleType: s.particleType,
    particleDensity: 45,
    animationSpeed: 1.0,
    decorationSize: 1.0,
    opacity: 0.85,
    intensity: 60,
    mobileReducedMotion: true,
    mobileParticleScale: 0.45,
    mobileHideCorners: false,
    elements: s.elements,
    placements: { ...DEFAULT_PLACEMENTS, ...(s.placements || {}) }
  },
  draftConfig: null,
  previousConfig: null,
  publishedAt: null
}));
