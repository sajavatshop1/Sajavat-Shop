import type { Product, JournalArticle } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'saj-01',
    name: 'Mayura Brass Urli with Floating Diya Set',
    sku: 'SAJ-URLI-MAYURA-01',
    category: 'diyas-candle-holders',
    categoryLabel: 'Diyas & Candle Holders',
    price: 3850,
    originalPrice: 4500,
    material: 'Virgin Brass (85% Copper, 15% Zinc)',
    craftHeritage: 'Moradabad Sand-Casting & Hand-Chiseling Atelier',
    weight: '1.85 kg',
    dimensions: '14" Diameter × 4.5" Height',
    stock: 24,
    featured: true,
    bestseller: true,
    highlightCategory: 'urlis',
    rating: 4.9,
    reviewsCount: 142,
    images: {
      main: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
      waterView: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
      engraving: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
      lifestyle: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      giftBox: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80'
    },
    finishes: [
      { id: 'antique-gold', name: 'Antique Heirloom Brass', hex: '#D4AF37' },
      { id: 'matte-gold', name: 'Raw Chiseled Matte Brass', hex: '#B8860B' },
      { id: 'rose-vermeil', name: 'Vintage Patina Gold', hex: '#A3702C' }
    ],
    description: 'A centerpiece steeped in imperial Indian heritage. Sand-cast by master artisans in Moradabad from virgin brass and hand-etched with intricate peacock (Mayura) feathers, this urli is sculpted to float fresh marigolds, jasmine buds, and burning diyas for Diwali, housewarmings, and festive evenings.',
    specifications: {
      materialCraft: 'Solid Virgin Bell-Metal Brass, hand-chiseled feather motifs with micro-hammered rim detailing.',
      dimensionsWeight: 'Diameter: 35.5 cm (14 in) • Depth: 11.5 cm • Net Weight: 1,850 grams.',
      ritualCare: 'Rinse with tepid water and mild tamarind paste or Pitambari powder once a season. Pat dry with soft muslin. Natural patina deepens character.',
      inTheBox: '1× Mayura Chiseled Urli, 5× Floating Brass Tealight Cups, 1× Sajavat Gold-Embossed Ritual Care Guide, 1× Velvet Storage Sack.'
    },
    pairings: ['saj-02', 'saj-03', 'saj-06']
  },
  {
    id: 'saj-02',
    name: 'Kashmiri Saffron & Sandalwood Soy Pillar',
    sku: 'SAJ-CNDL-KASHMIR-02',
    category: 'candles-fragrance',
    categoryLabel: 'Candles & Fragrance',
    price: 1850,
    originalPrice: 2200,
    material: 'Pure Cold-Pressed Soy Wax & Mysore Sandalwood Oil',
    craftHeritage: 'Small-Batch Hand-Poured in Khari Baoli Blending Studio',
    weight: '620 g (Burn Time: 65 Hours)',
    dimensions: '3.5" Diameter × 5" Height',
    stock: 45,
    featured: true,
    bestseller: true,
    highlightCategory: 'aromatics',
    rating: 4.8,
    reviewsCount: 98,
    images: {
      main: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=80',
      lifestyle: 'https://images.unsplash.com/photo-1543257580-7269da773bf5?auto=format&fit=crop&w=1200&q=80',
      giftBox: 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=1200&q=80'
    },
    description: 'Infused with distilled Mysore sandalwood, pure saffron stigmas, and subtle notes of night-blooming jasmine. Poured by hand into an amber fluted glass vessel with a lead-free organic Egyptian cotton dual wick.',
    specifications: {
      materialCraft: '100% natural biodegradable soy wax, IFRA certified therapeutic grade essential botanical oils.',
      dimensionsWeight: 'Wax Weight: 420g • Vessel Gross Weight: 620g • Estimated Burn: 65 continuous hours.',
      ritualCare: 'Trim wick to 1/4 inch before each burn. Allow wax to melt uniformly to the vessel rim during the initial burn to avoid tunneling.',
      inTheBox: '1× Saffron & Sandalwood Fluted Candle, 1× Handcrafted Brass Snuffer Cap, 1× Botanical Story Card.'
    },
    pairings: ['saj-01', 'saj-04']
  },
  {
    id: 'saj-03',
    name: 'Ashtalakshmi Seven-Tier Pooja Diya',
    sku: 'SAJ-DIYA-LAKSHMI-03',
    category: 'diyas-candle-holders',
    categoryLabel: 'Diyas & Candle Holders',
    price: 4950,
    originalPrice: 5800,
    material: 'Heavy Cast Brass with Antique Vermeil Finish',
    craftHeritage: 'Kumbakonam Lost-Wax Heritage Casting Technique',
    weight: '2.4 kg',
    dimensions: '6.5" Base × 16" Height',
    stock: 18,
    featured: true,
    bestseller: false,
    highlightCategory: 'highlights',
    rating: 5.0,
    reviewsCount: 76,
    images: {
      main: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b8?auto=format&fit=crop&w=1200&q=80',
      lifestyle: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
      engraving: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80'
    },
    description: 'An architectural sacred lamp rising 16 inches tall with seven descending oil tiers adorned with the sacred symbols of Ashtalakshmi for abundance, joy, and peace in your puja sanctum or foyer.',
    specifications: {
      materialCraft: 'Lost-wax cast virgin bell-metal brass, hand-filed tiered oil wells designed for pure ghee and cotton wicks.',
      dimensionsWeight: 'Height: 40 cm • Base Diameter: 16.5 cm • Weight: 2,400 grams.',
      ritualCare: 'Clean soot gently with warm soapy water and lemon. Do not use wire bristles.',
      inTheBox: '1× Ashtalakshmi 7-Tier Brass Diya, 21× Organic Raw Cotton Wicks, 1× Brass Wick Tweezer.'
    },
    pairings: ['saj-01', 'saj-05']
  },
  {
    id: 'saj-04',
    name: 'Jaipur Floral Hand-Painted Toran & Bandhanwar',
    sku: 'SAJ-TRN-JAIPUR-04',
    category: 'festive-decorations',
    categoryLabel: 'Festive Decorations',
    price: 2450,
    originalPrice: 2950,
    material: 'Raw Tussar Silk with Brass Gota Patti & Zari Borders',
    craftHeritage: 'Jaipur Master Block-Printers & Zardozi Embroiderers',
    weight: '380 g',
    dimensions: '42" Length × 8.5" Drop',
    stock: 35,
    featured: true,
    bestseller: true,
    highlightCategory: 'highlights',
    rating: 4.9,
    reviewsCount: 112,
    images: {
      main: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      lifestyle: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80'
    },
    description: 'Welcoming prosperity through the threshold. Hand-crafted using tussar silk, embroidered with real metallic gota and adorned with brass bells that gently chime in the festive breeze.',
    specifications: {
      materialCraft: 'Pure Handwoven Tussar Silk, micro-bead embroidery, polished cast brass mini ghungroo bells.',
      dimensionsWeight: 'Length: 106 cm (Fits standard doorframe of 36–42 inches) • Drop: 22 cm.',
      ritualCare: 'Dry clean only. Store wrapped in acid-free tissue paper when not in season.',
      inTheBox: '1× Master Embroidered Festive Door Toran with Brass Loop Hooks.'
    },
    pairings: ['saj-01', 'saj-03']
  },
  {
    id: 'saj-05',
    name: 'Makrana White Marble Lotus Incense & Dhoop Burner',
    sku: 'SAJ-ACC-MAKRANA-05',
    category: 'home-accents',
    categoryLabel: 'Home Accents',
    price: 2250,
    originalPrice: 2600,
    material: 'Grade-A Natural Makrana White Marble',
    craftHeritage: 'Agra Marble Inlay & Stone Piercing Guild',
    weight: '1.2 kg',
    dimensions: '7" Diameter × 3" Height',
    stock: 29,
    featured: false,
    bestseller: false,
    highlightCategory: 'pairs',
    rating: 4.7,
    reviewsCount: 64,
    images: {
      main: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
      lifestyle: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=80'
    },
    description: 'Carved out of pristine Makrana marble — the same stone celebrated in royal Indian palaces. The perforated lotus dome allows aromatic dhoop smoke to billow gracefully like temple mist.',
    specifications: {
      materialCraft: 'Solid hand-carved natural Makrana marble with perforated jali dome and brass inner ash tray.',
      dimensionsWeight: 'Diameter: 18 cm • Height: 7.5 cm • Net Weight: 1,200 grams.',
      ritualCare: 'Wipe with damp cotton cloth. Avoid acidic cleaners on genuine marble.',
      inTheBox: '1× Makrana Lotus Marble Base, 1× Perforated Dome, 1× Pure Brass Dhoop Cup, 10× Organic Guggal Sambrani Dhoop Cones.'
    },
    pairings: ['saj-02', 'saj-01']
  },
  {
    id: 'saj-06',
    name: 'Rajwada Hand-Hammered Brass Thali Set',
    sku: 'SAJ-TBL-RAJWADA-06',
    category: 'table-decor',
    categoryLabel: 'Table Décor',
    price: 6200,
    originalPrice: 7500,
    material: 'Pure Food-Grade Heavy Bell-Metal Brass (Kansa finish)',
    craftHeritage: 'Jodhpur Royal Guild of Hammered Metalcraft',
    weight: '2.8 kg',
    dimensions: '13" Diameter Dinner Thali + 4 Katoris',
    stock: 14,
    featured: true,
    bestseller: true,
    highlightCategory: 'pairs',
    rating: 5.0,
    reviewsCount: 89,
    images: {
      main: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
      lifestyle: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80'
    },
    description: 'Transform festive banquets and Diwali feasts into regal celebrations. Master artisans hammer each thali over 2,000 times by hand to produce an incandescent textured gleam.',
    specifications: {
      materialCraft: 'Pure virgin brass with tin-lined inner coating (traditional kalai) certified safe for sour foods.',
      dimensionsWeight: 'Thali: 33 cm (13 in) • 4× Katoris (150ml each) • 1× Halwa Plate • 1× Hammered Tumbler.',
      ritualCare: 'Wash with mild natural dish cleanser. Polish periodically with lemon juice and salt for eternal shine.',
      inTheBox: '1× Hammered Master Thali, 4× Royal Bowls, 1× Dessert Bowl, 1× Water Goblet, 1× Brass Spoon, Sajavat Brocade Storage Bag.'
    },
    pairings: ['saj-01', 'saj-02']
  },
  {
    id: 'saj-07',
    name: 'Sajavat Shahi Royal Diwali Gift Hamper',
    sku: 'SAJ-GFT-SHAHI-07',
    category: 'gifts-hampers',
    categoryLabel: 'Gifts & Hampers',
    price: 5400,
    originalPrice: 6500,
    material: 'Artisanal Brass, Soy Wax, Raw Wild Honey & Kashmiri Saffron',
    craftHeritage: 'Curated by Sajavat Heritage Atelier',
    weight: '3.1 kg',
    dimensions: '16" × 12" × 6" Velvet Trunk',
    stock: 22,
    featured: true,
    bestseller: true,
    highlightCategory: 'highlights',
    rating: 4.9,
    reviewsCount: 164,
    images: {
      main: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80',
      lifestyle: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80'
    },
    description: 'The pinnacle of festive gifting for family, esteemed clients, and royal celebrations. Presented in a bespoke handcrafted wine-burgundy velvet trunk with gold-foiled crest, brass lock, and personalized wax-sealed gift message.',
    specifications: {
      materialCraft: 'Hand-made wooden trunk covered in rich imperial velvet, brass hardware with hand-carved accents.',
      dimensionsWeight: 'Box: 40 × 30 × 15 cm • Total Weight: 3.1 kg.',
      ritualCare: 'Store in dry place. Candles should be kept away from direct heat until unwrapped.',
      inTheBox: '1× Hand-cast Brass Diya, 1× Kashmiri Sandalwood Soy Candle (65hr), 1× Jar of Wild Forest Honey with Brass Dipper, 1× Gram of Royal Kashmiri Saffron, 1× Hand-marbled Greeting Card.'
    },
    pairings: ['saj-01', 'saj-04']
  },
  {
    id: 'saj-08',
    name: 'Chanderi Marigold Floral Garland with Brass Bells',
    sku: 'SAJ-DEC-CHANDERI-08',
    category: 'festive-decorations',
    categoryLabel: 'Festive Decorations',
    price: 1650,
    originalPrice: 1950,
    material: 'Organza Petals, Silk Thread & Solid Brass Chimes',
    craftHeritage: 'Mathura Handcrafted Festive Floral Atelier',
    weight: '260 g',
    dimensions: '5 ft Length',
    stock: 50,
    featured: false,
    bestseller: true,
    highlightCategory: 'highlights',
    rating: 4.8,
    reviewsCount: 52,
    images: {
      main: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      lifestyle: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b8?auto=format&fit=crop&w=1200&q=80'
    },
    description: 'Everlasting festive warmth for your entryway, mandir backdrop, or dining drape. Crafted with tactile spun organza and finished with melodious solid brass temple bells.',
    specifications: {
      materialCraft: 'Premium fade-resistant organza, hand-strung with golden metallic accents and bell-metal bells.',
      dimensionsWeight: 'Length: 152 cm (5 feet) • Gross Weight: 260 grams.',
      ritualCare: 'Store loosely looped in a cotton pouch between celebrations.',
      inTheBox: 'Set of 2× Five-Foot Chanderi Marigold Brass Garland Strands.'
    },
    pairings: ['saj-01', 'saj-04']
  }
];

export const INITIAL_JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'art-01',
    title: 'The Art of the Festive Foyer: Styling Urlis, Floating Petals, and Living Brass',
    subtitle: 'From threshold purification to atmospheric candlelight: curating a sensorial welcoming ritual for celebrations.',
    slug: 'festive-foyer-styling-guide',
    category: 'festive-styling',
    categoryLabel: 'Festive Styling',
    readTime: '6 min read',
    author: 'Vedika Sharma',
    authorTitle: 'Heritage Historian & Sajavat Curator',
    authorBio: 'Vedika specializes in classical Indian domestic rituals and spatial aesthetics, advising heritage restorations and private collectors.',
    date: 'October 2026',
    publishedIsoDate: '2026-10-01T08:00:00+05:30',
    modifiedIsoDate: '2026-10-10T12:00:00+05:30',
    leadExcerpt: 'The threshold of an Indian home is sacred. Explore how thoughtful placement of hand-chiseled brass urlis, floating mogra blooms, and slow-burning candlelight transforms entrance spaces into tranquil sanctuaries.',
    keyTakeaways: [
      'Anchor the foyer with a 12 to 14-inch solid brass urli on an unlacquered wooden console or marble threshold.',
      'Always float water-tolerant floral buds (marigold petals, mogra, jasmine) and add two drops of natural vetiver or rose essential oil.',
      'Create asymmetric visual balance by clustering taller brass lamps (like tiered Ashtalakshmi deepams) on the left side and lower soy candle vessels on the right.',
      'Avoid artificial lacquered metals that look cold; unlacquered virgin bell-metal warmly mirrors the dancing amber flame.'
    ],
    content: [
      'In traditional Indian spatial philosophy, the entryway or deorhi is far more than a transition corridor; it is an energetic threshold where the outside world recedes and domestic sanctuary begins.',
      'At the center of this sacred composition stands the urli. Historically fashioned from bell-metal in royal South Indian and Awadhi estates, a water-filled vessel represents cool abundance and invokes the grace of Lakshmi.',
      'To build an inviting festive composition, always begin with proportion. A 14-inch heavy brass urli commands visual gravity without obstructing movement. Pour fresh room-temperature water and scatter aromatic Indian blooms.',
      'Pair the water element with living fire: place solid brass floating tealights between petals, and flank the setting with tiered deepams. The resulting interplay of dancing flame and ripple reflections doubles ambient evening radiance.'
    ],
    sections: [
      {
        id: 'threshold-sanctuary',
        heading: '1. The Threshold as Sacred Sanctuary',
        subheading: 'Understanding the energetic role of the entrance in classical aesthetics',
        paragraphs: [
          'In Vastu Shastra and traditional Indian architecture, the entrance of a residence sets the energetic frequency of the home. Before guests cross your lintel, their senses register the ambient temperature, scent, and luminance.',
          'Styling with brass brings the element of earth and fire into harmony. When guests step inside from the evening chill, the golden gleam of authentic unlacquered brass radiates comforting warmth that synthetic surfaces simply cannot replicate.'
        ],
        callout: 'Patron Styling Note: Never crowd the threshold. Leave at least 3 feet of clear walking radius so the luminous reflections in the water can be appreciated from every approach angle.'
      },
      {
        id: 'urli-architecture',
        heading: '2. The Centerpiece Urli: Geometry, Water & Flora',
        subheading: 'How to arrange marigolds, mogra, and floating brass tealights',
        paragraphs: [
          'The vessel itself should be substantial—ideally sand-cast bell-brass with hand-hammered fluting or peacock-chiseled rims. Place it either directly on a clean stone floor or elevated upon a hand-loomed oat linen runner.',
          'Fill the vessel to three-quarters depth with clear water. Before placing flowers, add two drops of natural khus (vetiver) or Kannauj rose oil. The warmth of the room will slowly release botanical aromatics throughout the entryway.',
          'Arrange fresh orange and yellow marigold petals in concentric rings around the perimeter, reserving the calm water center for three floating solid brass tealights. The contrast between bright saffron flora and golden brass is an eternal festive signature.'
        ]
      },
      {
        id: 'asymmetric-lighting',
        heading: '3. Asymmetric Lighting: Balancing Deepams & Scented Vessels',
        subheading: 'Creating dynamic vertical height without visual clutter',
        paragraphs: [
          'Symmetry in festive lighting can feel stiff and institutional. Instead, employ the classical Indian principle of asymmetric harmony.',
          'Place your tallest light source—such as our 16-inch Ashtalakshmi tiered oil lamp—on the left side of your console. On the right, position a heavier, lower scented soy pillar candle infused with Mysore sandalwood and saffron stigmas.',
          'This triangular arrangement directs the eye naturally through the composition, culminating at the reflective water center.'
        ],
        callout: 'Pro Tip: Trim cotton wicks to 5mm before ceremonial lighting to prevent smoke and ensure a calm, steady amber teardrop flame.'
      }
    ],
    faqs: [
      {
        question: 'How long do fresh flowers stay vibrant in a festive brass urli?',
        answer: 'Fresh marigolds and rose petals remain pristine for 24 to 36 hours in cool water. For longer festive occasions, change the water each morning, mist the petals gently with cool water, and remove any submerged stems that might accelerate wilting.'
      },
      {
        question: 'What oil is best suited for lighting traditional brass diyas in the foyer?',
        answer: 'Pure cold-pressed sesame (til) oil or mustard oil is traditionally recommended for brass lamps because it produces a clean, high-intensity golden flame with minimal soot. Alternatively, clarified cow ghee provides an exceptionally serene, sweet fragrance ideal for indoor rituals.'
      },
      {
        question: 'How do you protect wooden consoles from water droplets and wax drips?',
        answer: 'We recommend placing a woven raw linen runner or a hand-etched brass tray beneath the urli and candle vessels. The textile protects wooden veneers while providing a tactile artisanal backdrop.'
      }
    ],
    tags: ['#FestiveStyling', '#BrassUrli', '#DiwaliDecor', '#FoyerDesign', '#IndianArtisan'],
    mentionedProductIds: ['saj-01', 'saj-02', 'saj-04'],
    image: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Handcrafted solid brass urli with floating marigolds and glowing brass diyas in festive foyer',
    essayNumber: 'Essay No. 01',
    featuredLead: true
  },
  {
    id: 'art-02',
    title: 'Vastu Shastra Principles: Sacred Placement of Brass Urlis, Water & Diyas',
    subtitle: 'Harnessing Ishanya directions, elemental balance, and sacred metalwork for positive household energy.',
    slug: 'vastu-brass-urli-placement-guide',
    category: 'living-ambience',
    categoryLabel: 'Living & Ambience',
    readTime: '5 min read',
    author: 'Aarav Singhania',
    authorTitle: 'Architect & Vedic Spatial Consultant',
    authorBio: 'Aarav integrates ancient Vedic architectural principles with contemporary luxury interiors across India and the UK.',
    date: 'October 2026',
    publishedIsoDate: '2026-10-03T09:00:00+05:30',
    modifiedIsoDate: '2026-10-09T14:00:00+05:30',
    leadExcerpt: 'In Vastu Shastra, placing water in brass vessels in the North-East quadrant invokes peace, clarity, and wealth. Learn the cardinal rules for positioning your festive brassware to enhance harmony.',
    keyTakeaways: [
      'The North-East (Ishanya) corner is ruled by the water element and Jupiter; placing a brass urli here clears stagnant energy.',
      'Always keep water fresh and still; stagnant or murky water reverses the positive vibrational benefits.',
      'Diyas facing North invite financial abundance and knowledge, while lamps facing East foster vitality and longevity.',
      'Never position oil lamps facing directly South, as classical Vastu associates this direction with Yamaraja and energy depletion.'
    ],
    content: [
      'For millennia, Indian domestic architecture has treated physical space as a living organism. Vastu Shastra does not prescribe superstitions; it maps how natural forces—solar radiation, geomagnetic poles, and elemental flows—affect human well-being.',
      'Among decorative objects, the brass urli holds unique prominence because it bridges three foundational elements: Earth (the heavy sand-cast metal alloy), Water (the liquid medium), and Fire (the floating lamp flame).',
      'When correctly aligned with the cardinal directions of your home or apartment, this holy triad harmonizes domestic stress and welcomes sattvic peace.'
    ],
    sections: [
      {
        id: 'ishanya-direction',
        heading: '1. The North-East Corner: Gateway of Abundance (Ishanya)',
        subheading: 'Why the North-East corner is the premier location for water vessels',
        paragraphs: [
          'In Vastu Shastra, the North-East quadrant is known as Ishanya Kon. It is the zone where geomagnetic currents enter the home and where the cosmic water element naturally gathers.',
          'Placing a shallow brass urli filled with clean water in the North-East corner of your living room, foyer, or puja altar activates mental clarity and invites spiritual tranquility.',
          'The brass metal itself—composed primarily of copper and zinc—acts as a subtle energetic conductor, transmuting the ambient atmospheric vibration.'
        ],
        callout: 'Vastu Rule: The water in your urli must always be pristine. Never allow dust or wilted petals to linger overnight, as stagnant water invites lethargy and energetic blockage.'
      },
      {
        id: 'cardinal-diya-facing',
        heading: '2. Directional Alignment for Lighting Diyas',
        subheading: 'North vs. East vs. West orientations for festive lamps',
        paragraphs: [
          'When positioning ceremonial brass diyas such as our Ashtalakshmi Deepam or Kuber Oil Lamp, observe which direction the flame wick points:',
          '• East Facing: Invites good health, vitality, spiritual elevation, and mental peace.',
          '• North Facing: Associated with Lord Kuber; invites financial prosperity, professional opportunities, and auspicious career expansion.',
          '• West Facing: Dispels external obstacles and fosters contentment.',
          '• South Facing: Strongly advised against in residential Vastu, as it drains prana from living areas.'
        ]
      },
      {
        id: 'foyer-vastu',
        heading: '3. Threshold & Living Room Harmonization',
        subheading: 'Positioning urlis in contemporary urban apartments',
        paragraphs: [
          'For patrons living in modern apartments without dedicated courtyards, place the urli just inside the main entrance on a low console table. Ensure it does not block the door arc.',
          'The sight of water and flowers as the first sensory experience upon entering immediately grounds the nervous system after urban commutes.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Can I keep a brass urli in the bedroom according to Vastu?',
        answer: 'Vastu Shastra generally advises against placing water vessels or decorative urlis in bedrooms, particularly near the bed. Water elements introduce active movement energy (chala) which can disrupt deep, restorative sleep. Keep urlis in the foyer, living area, balcony, or mandir.'
      },
      {
        question: 'Does the brass metal need to be purified before installation?',
        answer: 'Yes, traditional practice recommends washing newly acquired brass with clean water and a drop of Ganga jal or rock salt water, then wiping dry with a pure cotton cloth before lighting the first ceremonial lamp.'
      },
      {
        question: 'What items can be floated in the urli alongside flowers?',
        answer: 'Aside from fresh marigolds and mogra, floating small unlacquered brass tealights, camphor crystals, or a single silver coin at the base of the urli is considered highly auspicious for inviting Lakshmi.'
      }
    ],
    tags: ['#VastuShastra', '#BrassDecor', '#PositiveEnergy', '#MandirDecor', '#HomeRituals'],
    mentionedProductIds: ['saj-01', 'saj-05', 'saj-02'],
    image: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Traditional brass urli placed in North-East corner with floating marigolds and serene reflection',
    essayNumber: 'Essay No. 02',
    featuredLead: false
  },
  {
    id: 'art-03',
    title: 'Inside Moradabad Foundries: The 400-Year Heritage of Sand-Cast Bell Metal',
    subtitle: 'From molten crucibles to hand-chiseling: the eleven sacred stages of authentic Indian brasscraft.',
    slug: 'moradabad-brass-heritage',
    category: 'artisan-notes',
    categoryLabel: 'Artisan Heritage',
    readTime: '7 min read',
    author: 'Meera Raghunathan',
    authorTitle: 'Curator & Metalcraft Historian',
    authorBio: 'Meera has documented traditional metallurgy in Uttar Pradesh and Tamil Nadu for national craft archives and international museums.',
    date: 'October 2026',
    publishedIsoDate: '2026-10-02T10:00:00+05:30',
    modifiedIsoDate: '2026-10-08T16:00:00+05:30',
    leadExcerpt: 'In the ancient bylanes of Moradabad, master smiths pour 1,000°C molten bell-metal into red-clay sand molds. Discover the generational alchemy that separates authentic heirlooms from factory-stamped metal.',
    keyTakeaways: [
      'Moradabad brassware is forged using four-century-old sand casting techniques, not modern sheet stamping.',
      'A true Sajavat urli or deepam undergoes 11 discrete artisanal operations performed by specialized guild families.',
      'Fine surface relief—like peacock plumage and lotus petals—is hand-struck using hand-forged iron chisels called chheni.',
      'Unlacquered virgin brass acquires an exquisite heirloom patina over decades that can be polished or embraced as living history.'
    ],
    content: [
      'In the labyrinthine bylanes of Moradabad, Uttar Pradesh—celebrated worldwide as the Peetal Nagri (City of Brass)—the air carries the rich scent of moist red river clay, burning charcoal, and molten bell-metal.',
      'For more than four centuries along the banks of the Ramganga, generational guilds of metalsmiths have preserved an irreplaceable craft lineage.',
      'While modern commercial retailers sell paper-thin stamped brass pressed out by automatic industrial stamping machines, Sajavat commissions exclusively through traditional sand-cast foundries.',
      'The difference is felt the moment you hold an artifact: the resolute heft of virgin bell-metal, the micro-textures of hand-struck chisels, and the deep melodic ring when struck.'
    ],
    sections: [
      {
        id: 'sand-casting-process',
        heading: '1. The Crucible & The Sand Mold',
        subheading: 'Ancient metallurgy in earthen pits',
        paragraphs: [
          'The birth of a brass urli begins with sand and clay. The karigar (artisan) packs fine riverbed sand mixed with molasses and clay into a wooden or iron flask, pressing a master wooden model into the center to create an impression.',
          'Meanwhile, in a subterranean furnace fed by hardwood charcoal, virgin copper and zinc ingots are heated in graphite crucibles to over 1,000 degrees Celsius.',
          'When the metal glows brilliant liquid orange, two artisans lift the crucible with long iron tongs and pour the molten alloy into the mold runner. The hiss of steam and the scent of fired sand mark the moment metal meets memory.'
        ],
        callout: 'Artisan Detail: Unlike mass-produced hollow metal, sand-cast pieces are solid, heavyweight, and structurally sound enough to be handed down through four generations.'
      },
      {
        id: 'chheni-chiseling',
        heading: '2. The Chheni & Hathoda: Hand-Carved Sacred Geometry',
        subheading: 'Master chiseling without computer numerical control',
        paragraphs: [
          'Once cooled and broken out of the sand matrix, the rough casting passes to the naqqash (master engraver). Sitting cross-legged on jute mats, the artisan cradles the heavy piece between leather-wrapped knees.',
          'Using small handmade iron chisels called chheni and light steel hammers, each petal of a lotus rim and each feather of a peacock crest is struck by hand. No lasers, no automated dies.',
          'Because each strike is directed by eye and muscle memory, no two Sajavat pieces in the world are mathematically identical. Each carries the rhythmic heartbeat of its maker.'
        ]
      },
      {
        id: 'unlacquered-philosophy',
        heading: '3. Why We Refuse Synthetic Lacquer',
        subheading: 'Living metal that breathes and matures with family history',
        paragraphs: [
          'Most commercial brass decor is sprayed with synthetic polyurethane lacquer to prevent tarnishing in warehouse transit. However, lacquer acts as a plastic shield that prevents metal from breathing.',
          'Over a few years, lacquered brass develops patchy milky spots where moisture creeps beneath the plastic film, and chemical strippers are needed to fix it.',
          'At Sajavat, we polish our pieces using only fine natural pumice, tamarind paste, and buffing wheels. The unlacquered brass breathes freely. It will mellow into a dignified antique patina, or can be restored to blinding golden luster in five minutes with natural citrus.'
        ]
      }
    ],
    faqs: [
      {
        question: 'How can you tell authentic sand-cast brass from pressed metal?',
        answer: 'Sand-cast brass has substantial weight, thick walls (3mm to 6mm), and subtle textural grain on the underside. When gently tapped with a wooden mallet or coin, it produces a deep, sustained bell-like resonance rather than a tinny clank.'
      },
      {
        question: 'Where is Sajavat brassware crafted?',
        answer: 'Every piece of our core brass collection is forged, chiseled, and hand-finished in Moradabad, Uttar Pradesh, by master artisan families who have practiced bell-metal casting for generations.'
      },
      {
        question: 'Is virgin brass safe for storing water and flowers?',
        answer: 'Yes, solid unlacquered virgin brass is completely natural and non-toxic. Brass has natural antibacterial and antimicrobial oligodynamic properties, which actually helps keep floral water fresher for longer.'
      }
    ],
    tags: ['#MoradabadHeritage', '#SandCasting', '#IndianArtisans', '#HandcraftedBrass', '#MetalGuilds'],
    mentionedProductIds: ['saj-01', 'saj-02', 'saj-05'],
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Moradabad brass artisan chiseling intricate patterns on solid brass vessel in historic atelier',
    essayNumber: 'Essay No. 03',
    featuredLead: false
  },
  {
    id: 'art-04',
    title: 'The Connoisseur\'s Guide to Brass Care: Restoring Golden Radiance vs. Aged Patina',
    subtitle: 'Preserving heirloom bell-metal with natural kitchen botanicals, Pitambari, and ritual care.',
    slug: 'brass-patina-care-restoration-guide',
    category: 'artisan-notes',
    categoryLabel: 'Ritual Care',
    readTime: '5 min read',
    author: 'Kavita Menon',
    authorTitle: 'Conservation Conservator & Senior Restorer',
    authorBio: 'Kavita advises Indian heritage estates and temple trusts on non-destructive preservation of historic metal antiquities.',
    date: 'October 2026',
    publishedIsoDate: '2026-10-04T11:00:00+05:30',
    modifiedIsoDate: '2026-10-10T15:00:00+05:30',
    leadExcerpt: 'Solid brass is eternal. Whether you revere the blazing golden radiance of fresh polish or cherish the dignified dusky patina of age, master the natural cleaning rituals that protect heirlooms across decades.',
    keyTakeaways: [
      'Unlacquered brass naturally oxidizes when exposed to air and moisture, developing a protective golden-brown patina.',
      'Natural tamarind pulp or lemon combined with fine rock salt provides safe, acid-balanced polishing without chemical abrasion.',
      'Always dry brass thoroughly with a microfiber cloth immediately after washing; air-drying creates water spot deposits.',
      'Apply a microscopic drop of cold-pressed virgin coconut oil with a soft cloth for long-term protection between festive seasons.'
    ],
    content: [
      'Unlike plated metals that flake and deteriorate when scratched, solid virgin brass is a noble material that cannot be ruined by surface oxidation.',
      'Tarnish is merely the metal reacting with atmospheric oxygen and sulfur to form a micro-thin protective barrier.',
      'In traditional Indian households, the cleaning of brassware before festivals was never viewed as a chore—it was a meditative ritual of renewal, clearing away past stagnation to welcome Lakshmi with brilliant light.'
    ],
    sections: [
      {
        id: 'patina-vs-shine',
        heading: '1. Two Philosophies: Blazing Gold vs. Antique Patina',
        subheading: 'Deciding the aesthetic personality of your heirloom',
        paragraphs: [
          'Before cleaning, decide which aesthetic you desire for your living space:',
          '• Imperial Golden Radiance: The high-polish mirror finish that catches every candle flame and reflects jewel tones in the room.',
          '• Aged Temple Patina: The soft, matte honey-bronze finish celebrated in antique wadas and South Indian temple sanctuaries, where the deepest engravings retain dark contrast.',
          'Both are beautiful and historically authentic. You can alternate between them across seasons.'
        ]
      },
      {
        id: 'natural-kitchen-cleansers',
        heading: '2. The Master Kitchen Recipe: Tamarind, Lemon & Salt',
        subheading: 'Chemical-free cleaning that preserves the metal skin',
        paragraphs: [
          'Commercial chemical sprays often contain harsh ammonia and caustic solvents that pit the metal surface. The gentlest, most effective polish is found right in the traditional Indian pantry:',
          '1. Soak 50g of dry seedless tamarind in half a cup of warm water for 15 minutes to make a thick paste.',
          '2. Add half a teaspoon of fine sea salt. The natural tartaric acid in tamarind dissolves copper oxides effortlessly.',
          '3. Gently rub the paste over the brass with your fingers or a soft cotton cloth. Watch the golden radiance emerge within 30 seconds.',
          '4. Rinse immediately under running lukewarm water to neutralize acidity, then wipe completely dry with a clean microfiber cloth.'
        ],
        callout: 'Crucial Rule: Never use steel wool, wire brushes, or abrasive nylon scouring pads on handcrafted brass. They create micro-scratches that dull the hand-chiseled detailing.'
      },
      {
        id: 'pitambari-technique',
        heading: '3. Using Pitambari Powder Correctly',
        subheading: 'How to achieve a streak-free showroom shine',
        paragraphs: [
          'Pitambari is India\'s legendary brass-cleaning powder, formulated with natural clay, soap, and mild tamarind essence.',
          'The common mistake is applying it dry. Always dampen the brass surface first, sprinkle a light dust of powder, and lather gently with a damp cotton sponge.',
          'Rinse thoroughly and pat dry immediately. If brass is left wet, mineral deposits in tap water will dry into white calcium rings.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Why does water left in a brass urli sometimes turn slightly green?',
        answer: 'This is verdigris (copper carbonate), a completely harmless reaction when copper in brass encounters water and oxygen over multiple days. Simply wipe the interior with lemon and salt, and rinse thoroughly.'
      },
      {
        question: 'How should festive brassware be stored between festivals?',
        answer: 'Ensure each piece is completely dry. Wrap each object in unbleached cotton muslin or breathable cloth pouches, and store in a dry wardrobe. Avoid sealing in airtight plastic bags, which can trap ambient moisture.'
      },
      {
        question: 'Can you clean antique brass with vinegar?',
        answer: 'Mild white vinegar mixed with flour and salt works well, but tamarind or lemon is preferred because tartaric and citric acids are gentler on hand-carved bell-metal alloys.'
      }
    ],
    tags: ['#BrassCare', '#HeirloomRestoration', '#PitambariGuide', '#CleaningRituals', '#TamarindCleaning'],
    mentionedProductIds: ['saj-01', 'saj-02', 'saj-04'],
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Traditional brass deepam being gently polished with natural paste to restore golden luster',
    essayNumber: 'Essay No. 04',
    featuredLead: false
  },
  {
    id: 'art-05',
    title: 'Why Botanical Soy & Pure Mysore Sandalwood Matter for Festive Wellness',
    subtitle: 'Abandoning petroleum paraffin for soot-free, slow-burning botanical waxes and indigenous Indian aromatics.',
    slug: 'botanical-fragrance-clean-lighting',
    category: 'living-ambience',
    categoryLabel: 'Living & Ambience',
    readTime: '5 min read',
    author: 'Dr. Vasudha Rao',
    authorTitle: 'Botanical Formulator & Aromatherapist',
    authorBio: 'Dr. Rao holds a doctorate in phytochemistry and consults on clean, non-toxic living and indigenous Indian perfumery.',
    date: 'September 2026',
    publishedIsoDate: '2026-09-25T10:00:00+05:30',
    modifiedIsoDate: '2026-10-05T12:00:00+05:30',
    leadExcerpt: 'Commercial paraffin candles release toxic hydrocarbons and synthetic phthalates into enclosed festive homes. Discover the physiological calm of pure botanical soy wax and distilled Mysore sandalwood.',
    keyTakeaways: [
      'Paraffin wax is derived from petroleum sludge and releases volatile toluene and benzene when burned in enclosed spaces.',
      'Cold-pressed botanical soy wax burns 30% cooler and 50% longer than paraffin, producing zero toxic black soot.',
      'Pure steam-distilled Mysore sandalwood and Kashmiri saffron provide therapeutic aromatherapy that soothes the nervous system.',
      'Lead-free braided cotton wicks ensure clean, steady combustion without mushrooming or indoor air pollution.'
    ],
    content: [
      'During festive celebrations, Indian households often burn dozens of lamps and candles simultaneously in enclosed living and dining spaces.',
      'Yet few patrons realize that commercial candles sold in department stores are manufactured from paraffin wax—a byproduct of crude oil refining that releases petrochemical emissions.',
      'At Sajavat, every scented candle vessel is poured with 100% farm-sourced botanical soy wax, blended with true cold-pressed essential oils and heritage Indian aromatics.'
    ],
    sections: [
      {
        id: 'the-paraffin-problem',
        heading: '1. The Paraffin Problem: Indoor Air Quality in Celebrations',
        subheading: 'Why conventional candles leave soot and headaches',
        paragraphs: [
          'When paraffin wax burns, it releases particulate matter comparable to low-grade diesel exhaust, including volatile organic compounds such as benzene, toluene, and formaldehyde.',
          'In closed air-conditioned apartments with children and elderly family members, burning synthetic candles can trigger respiratory irritation, eye stinging, and headaches during Diwali gatherings.',
          'Furthermore, the petroleum soot settles as an invisible greasy film on your heirloom brassware, silk curtains, and pristine whitewashed walls.'
        ]
      },
      {
        id: 'clean-soy-physics',
        heading: '2. The Physics of Clean Soy Wax',
        subheading: 'Cooler burn, extended life, and superior scent dispersion',
        paragraphs: [
          'Soy wax is derived from hydrogenated soybean oil—a renewable, biodegradable agricultural crop. Because soy has a lower melting point than petroleum wax, it creates a cooler, larger liquid wax pool.',
          'This allows our 350-gram candle pots to burn cleanly for over 65 hours, releasing delicate essential oils into the room without scorching the delicate aromatic molecules.',
          'Soy wax is water-soluble; any accidental spill on marble tables or tablecloths wipes clean with simple warm water and soap.'
        ]
      },
      {
        id: 'mysore-sandalwood',
        heading: '3. The Sacred Botany of Mysore Sandalwood & Saffron',
        subheading: 'Why genuine botanical aromatics cannot be synthesized in a lab',
        paragraphs: [
          'Synthetic fragrance oils rely on petrochemical phthalates that smell loud, harsh, and cloying. In contrast, genuine distilled Santalum album (Mysore sandalwood) contains high concentrations of alpha-santalol.',
          'In clinical olfactory studies, inhaling natural sandalwood stimulates the limbic system, reducing cortisol (stress hormone) levels and lowering sympathetic nervous tension within minutes.',
          'Blended with Kashmiri saffron and night-blooming neroli, our candles envelope your festive celebrations in the sublime calm of ancient temple sanctums.'
        ],
        callout: 'Patron Tip: Always burn your candle for at least 2 hours on its first lighting so the wax pool reaches the edge of the pot. This prevents "tunneling" and doubles overall burn life.'
      }
    ],
    faqs: [
      {
        question: 'Are Sajavat soy candles safe to burn around pets and infants?',
        answer: 'Yes. Our candles use 100% non-GMO soy wax, pure lead-free unbleached cotton wicks, and phthalate-free botanical oils. They produce virtually zero soot and are safe for homes with pets and small children.'
      },
      {
        question: 'Can the brass and ceramic candle containers be reused after the wax finishes?',
        answer: 'Absolutely. Once the wax is nearly finished, pour in hot water to float any remaining wax, wash with soap and water, and repurpose the solid brass vessel as a trinket pot, kumkum holder, or succulent planter.'
      },
      {
        question: 'Why do pure soy candles sometimes have a slightly frosted top surface?',
        answer: 'Frosting (small white crystal blooms on the wax surface) is a natural hallmark of 100% pure soy wax without synthetic chemical stabilizers. It does not affect burn quality or fragrance throw in any way.'
      }
    ],
    tags: ['#CleanCandles', '#SoyWax', '#MysoreSandalwood', '#WellnessLiving', '#NonToxicDecor'],
    mentionedProductIds: ['saj-03', 'saj-06'],
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Clean burning botanical soy candle in hand-hammered brass vessel with natural sandalwood notes',
    essayNumber: 'Essay No. 05',
    featuredLead: false
  },
  {
    id: 'art-06',
    title: 'The Royal Festive Table: Layering Bell-Metal Kansa, Hand-Etched Brass & Candlelight',
    subtitle: 'Curating an unforgettable banquet table with Ayurvedic metals, raw slubbed linens, and ambient low-light rivers.',
    slug: 'setting-the-festive-feast',
    category: 'table-decor',
    categoryLabel: 'Table Décor',
    readTime: '6 min read',
    author: 'Meera Kapur',
    authorTitle: 'Dining Stylist & Gastronomy Consultant',
    authorBio: 'Meera curates celebratory tablescapes for high-profile festive galas, weddings, and culinary pavilions.',
    date: 'September 2026',
    publishedIsoDate: '2026-09-20T12:00:00+05:30',
    modifiedIsoDate: '2026-10-06T11:00:00+05:30',
    leadExcerpt: 'Festive dining is theater. Master the art of layering Ayurvedic bronze Kansa thalis with hand-etched brass accents, tactile oat linens, and low-profile candlelight that invites intimate celebration.',
    keyTakeaways: [
      'Keep floral and brass centerpieces below eye level (under 10 inches) so sightlines remain clear across dinner conversations.',
      'Layer tactile textures: coarse raw linen runners beneath gleaming mirror-polished brass and warm matte ceramic tableware.',
      'Ayurvedic Kansa (bronze) tableware balances food acidity and imparts majestic imperial court dignity to festive feasts.',
      'Create a continuous "river of light" down the center of long banquet tables using alternating brass tealights and lotus diyas.'
    ],
    content: [
      'An unforgettable festive dinner is never merely about the culinary menu; it is about the architecture of the table where family bonds are rekindled.',
      'In imperial Indian banquets—from Awadhi dastarkhwans to Rajput feast pavilions—table settings were designed as multi-sensory orchestrations.',
      'By balancing solid hand-beaten metalware with tactile natural fabrics and warm amber illumination, your table becomes an inviting haven of hospitality.'
    ],
    sections: [
      {
        id: 'table-architecture',
        heading: '1. The Foundation: Raw Linens & Tactile Runners',
        subheading: 'Creating contrast before setting the first dish',
        paragraphs: [
          'Begin with texture. An unpolished dark wood or travertine dining table looks best with a single runner running down the center rather than full placemats.',
          'Choose unbleached slubbed oat linen or raw handloom khadi. The rough, matte texture of natural yarn provides an earthy backdrop against which burnished brass and bronze gleam with dramatic intensity.'
        ]
      },
      {
        id: 'ayurvedic-kansa',
        heading: '2. The Reverence of Kansa & Brass Dining',
        subheading: 'Ayurvedic wellness woven into celebratory feasts',
        paragraphs: [
          'In classical Ayurveda, dining from Kansa (an alloy of 78% copper and 22% tin) is celebrated in the Charaka Samhita for balancing pitta dosha, purifying food, and alkalizing dishes.',
          'Pair bell-metal Kansa thalis with our hand-etched solid brass napkin rings and water goblets. The heavy, resonant chime of bell-metal cutlery instantly elevates the occasion from a regular dinner into an imperial ceremony.'
        ]
      },
      {
        id: 'river-of-light',
        heading: '3. The River of Light: Centerpiece Illumination',
        subheading: 'Arranging low-profile lighting without blocking eye contact',
        paragraphs: [
          'The cardinal rule of luxury dining tables is to keep centerpieces low. Nothing frustrates guests more than talking around towering floral vases.',
          'Instead, create a central "river of light." Cluster pairs of our Lotus Diya Sets along the centerline of the table, interspersed with low brass urlis filled with fresh mogra blossoms.',
          'The flickering candlelight casts a gentle amber glow upward onto guests’ faces, making everyone look radiant and creating an atmosphere of cozy intimacy.'
        ],
        callout: 'Styling Secret: Scatter loose cardamom pods, whole star anise, and fresh orange peel curls along the runner between diyas. The rising heat gently releases exotic spice scents.'
      }
    ],
    faqs: [
      {
        question: 'Is it safe to serve hot or acidic food in brass tableware?',
        answer: 'Unlined brass should not be used for highly acidic foods like lemon, vinegar, or tomato-heavy curries, as acid can react with brass. For acidic dishes, use traditional tin-lined (kalai) brass or Ayurvedic Kansa (bronze), which is completely safe for all food types.'
      },
      {
        question: 'How do you clean brass napkin rings and table accents after greasy meals?',
        answer: 'Wash in warm water with mild dishwashing liquid and a soft sponge. Never put handcrafted brass in an automatic dishwasher. Dry thoroughly with a microfiber towel to avoid spots.'
      },
      {
        question: 'How many candles should be placed on a 6-seater or 8-seater table?',
        answer: 'For a 6-seater dining table, 4 to 6 low brass tea-light votives or diyas spaced 8 inches apart down the center creates an optimal ribbon of light without overcrowding serving bowls.'
      }
    ],
    tags: ['#TableStyling', '#FestiveBanquet', '#KansaTableware', '#TablescapeDecor', '#DiwaliFeast'],
    mentionedProductIds: ['saj-04', 'saj-01', 'saj-07'],
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Imperial festive dining tablescape with raw linen runners, solid brass tableware and glowing candles',
    essayNumber: 'Essay No. 06',
    featuredLead: false
  },
  {
    id: 'art-07',
    title: 'The Art of the Thoughtful Keepsake: Why Heirlooms Outlive Disposable Hampers',
    subtitle: 'Moving beyond ephemeral commercial gifts towards enduring hand-crafted artifacts that carry blessings across generations.',
    slug: 'art-of-the-thoughtful-keepsake',
    category: 'gifting',
    categoryLabel: 'Conscious Gifting',
    readTime: '4 min read',
    author: 'Rohit Verma',
    authorTitle: 'Curatorial Gifting Partner',
    authorBio: 'Rohit designs bespoke VIP gifting collections for royal families, cultural institutions, and conscious luxury brands.',
    date: 'October 2026',
    publishedIsoDate: '2026-10-05T09:00:00+05:30',
    modifiedIsoDate: '2026-10-09T18:00:00+05:30',
    leadExcerpt: 'Commercial gift hampers filled with mass-market confectioneries and plastic shrink-wrap are quickly forgotten. Discover why heirloom bell-metal brassware and botanical aromatics create memories that gracefully endure.',
    keyTakeaways: [
      'Disposable festive hampers contribute massive plastic waste and create minimal emotional connection.',
      'An heirloom brass diya or soy candle becomes a permanent fixture brought out during every annual family celebration.',
      'Packaging should be biodegradable: artisanal handmade Lokta paper, organic unbleached cotton twill, and real sealing wax.',
      'A personalized handwritten note transforms a luxury gift into a sacred blessing that recipients cherish for decades.'
    ],
    content: [
      'In an era inundated with commercial consumerism, gifting during Indian festivities has frequently degenerated into perfunctory exchange of shrink-wrapped cellophane baskets and mass-produced sweets.',
      'Yet historically in India, a festive gift was an upahar—an offering of reverence, goodwill, and auspicious blessings (shubh mangal).',
      'When you gift a hand-cast piece of Moradabad brass or a hand-poured botanical candle in a keepsake velvet trunk, you are presenting an artifact that will be cherished and illuminated year after year.'
    ],
    sections: [
      {
        id: 'disposable-vs-enduring',
        heading: '1. The Ephemeral vs. The Enduring',
        subheading: 'Why physical weight and craft lineage matter to the recipient',
        paragraphs: [
          'Food hampers are consumed or discarded within forty-eight hours. Plastic-lined novelty items end up in municipal landfills.',
          'In contrast, a solid sand-cast brass urli or lotus diya holds physical presence. When your recipient places it in their foyer or mandir and lights the first cotton wick, your blessing is renewed each Diwali evening.'
        ]
      },
      {
        id: 'ceremonial-unboxing',
        heading: '2. The Ritual of Unboxing: Lokta & Wax Seals',
        subheading: 'Tactile presentation that respects the artisan and the patron',
        paragraphs: [
          'At Sajavat, our packaging philosophy rejects all single-use plastics. Our Shahi Royal Hampers arrive in keepsake imperial wine-burgundy velvet trunks adorned with solid brass latches.',
          'Inside, artifacts rest cushioned in raw organic cotton batting and wrapped in fibrous Himalayan Lokta paper, tied with unbleached cotton cord and stamped with our custom curatorial wax seal.',
          'Opening the package is an experiential ritual that engages sight, touch, and the fragrant release of wild sandalwood.'
        ],
        callout: 'Concierge Tip: For corporate or bespoke family gifting, request handwritten personalized blessings on our handmade deckle-edge cotton rag cards.'
      }
    ],
    faqs: [
      {
        question: 'Does Sajavat provide custom corporate gifting services?',
        answer: 'Yes, our Concierge desk curates bespoke gift boxes for companies and weddings, complete with custom brass engravings, personalized wax seals, and direct nationwide doorstep delivery.'
      },
      {
        question: 'Are all gift hampers shipped in protective outer packaging?',
        answer: 'Yes, every velvet keepsake trunk is enclosed in an insured, impact-tested double-wall corrugated outer shipping container to guarantee pristine delivery across India.'
      }
    ],
    tags: ['#FestiveGifting', '#CorporateGifting', '#HeirloomBlessings', '#VelvetTrunks', '#ConsciousLuxury'],
    mentionedProductIds: ['saj-07', 'saj-08', 'saj-01'],
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Luxury velvet keepsake gift hamper with solid brass diya, botanical soy candle, and wax sealed card',
    essayNumber: 'Essay No. 07',
    featuredLead: false
  }
];

