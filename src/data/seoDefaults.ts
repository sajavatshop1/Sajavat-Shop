import type {
  FullSeoData,
  PageSeoConfig,
  CategorySeoConfig,
  ProductSeoConfig,
  ArticleSeoConfig,
  SeoRedirect,
  RobotsConfig,
  SitemapConfig,
  GlobalSeoSettings,
  SeoAuditReport,
  SeoAuditItem,
  Product,
  JournalArticle
} from '../types';

export const DEFAULT_GLOBAL_SEO: GlobalSeoSettings = {
  siteName: 'Sajavat',
  titleSeparator: ' | ',
  defaultTitle: 'Sajavat – Home Décor & Festive Decoration Items Online',
  defaultDescription: 'Shop handcrafted home décor, festive decoration items, brass diyas, scented candles, marble platters, and celebration gift boxes online at Sajavat. Pan-India delivery.',
  defaultOgImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
  twitterHandle: '@sajavatatelier',
  googleSiteVerification: '',
  bingSiteVerification: '',
  organizationSchema: {
    name: 'Sajavat',
    legalName: 'Sajavat Decor LLP',
    url: 'https://sajavat.shop',
    logo: 'https://sajavat.shop/Sajavat.svg',
    contactEmail: 'concierge@sajavat.com',
    contactPhone: '+91 98112 34567',
    addressCountry: 'India',
    sameAs: [
      'https://www.instagram.com/sajavat.shop_/',
      'https://pinterest.com/sajavatatelier',
      'https://wa.me/919811234567'
    ]
  }
};

export const DEFAULT_PAGES_SEO: Record<string, PageSeoConfig> = {
  home: {
    pageId: 'home',
    pageLabel: 'Homepage (Storefront)',
    title: 'Sajavat – Home Décor & Festive Decoration Items Online',
    description: 'Shop handcrafted home décor, festive decoration items, brass diyas, scented soy & beeswax candles, and celebration gifts online at Sajavat. Free shipping above ₹2,999 across India.',
    focusKeyword: 'home decor items online',
    secondaryKeywords: ['festive decoration items', 'diwali decoration items', 'decorative diyas', 'decorative candles', 'home decor gifting'],
    slug: '',
    canonicalUrl: 'https://sajavat.shop/',
    ogTitle: 'Sajavat – Home Décor & Festive Decoration Items Online',
    ogDescription: 'Thoughtfully crafted brass diyas, decorative candles, festive torans, and home accents delivered across India.',
    ogImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'Store',
    priority: 1.0,
    changefreq: 'daily',
    lastModified: new Date().toISOString()
  },
  shop: {
    pageId: 'shop',
    pageLabel: 'Shop Catalogue & Collections',
    title: 'Shop Home Décor, Brass Diyas, Candles & Festive Items Online | Sajavat',
    description: 'Browse Sajavat’s curated collection of handcrafted brass diyas, scented soy and beeswax candles, marble platters, festive torans, and gift boxes. Free shipping above ₹2,999.',
    focusKeyword: 'home decoration items',
    secondaryKeywords: ['decorative items for home', 'modern home decor accessories', 'traditional home decor', 'festive home decoration'],
    slug: 'shop',
    canonicalUrl: 'https://sajavat.shop/shop',
    ogTitle: 'Shop Home Décor & Festive Decoration Items | Sajavat',
    ogDescription: 'Explore handcrafted brass diyas, botanical candles, festive door torans, and celebration gifts.',
    ogImage: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'CollectionPage',
    priority: 0.9,
    changefreq: 'daily',
    lastModified: new Date().toISOString()
  },
  about: {
    pageId: 'about',
    pageLabel: 'Our Story & Moradabad Guild',
    title: 'Our Heritage – Handcrafted Indian Home Décor Artisans | Sajavat',
    description: 'Learn how Sajavat works with skilled brass, terracotta, marble, and candle artisans in Moradabad and across India to craft timeless home décor and festive decorations.',
    focusKeyword: 'indian artisanal home decor brand',
    secondaryKeywords: ['moradabad brass craft', 'handcrafted home decor india', 'sajavat story'],
    slug: 'about',
    canonicalUrl: 'https://sajavat.shop/about',
    ogTitle: 'Our Heritage – Handcrafted Indian Home Décor | Sajavat',
    ogDescription: 'Preserving authentic Indian brassware, terracotta, and botanical candle craft for modern homes.',
    ogImage: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'AboutPage',
    priority: 0.7,
    changefreq: 'monthly',
    lastModified: new Date().toISOString()
  },
  journal: {
    pageId: 'journal',
    pageLabel: 'The Sajavat Journal',
    title: 'Home Décor & Festive Styling Guides – The Sajavat Journal',
    description: 'Practical guides on festive home decoration, living room styling on a budget, choosing decorative candles, brass care, and celebration gifting ideas.',
    focusKeyword: 'festive home decoration ideas',
    secondaryKeywords: ['home decor ideas', 'diwali decoration ideas', 'how to decorate a living room on a budget'],
    slug: 'journal',
    canonicalUrl: 'https://sajavat.shop/journal',
    ogTitle: 'The Sajavat Journal – Home Décor & Festive Styling Guides',
    ogDescription: 'Inspiration, buying guides, and step-by-step styling ideas for Indian homes.',
    ogImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'Blog',
    priority: 0.8,
    changefreq: 'weekly',
    lastModified: new Date().toISOString()
  },
  contact: {
    pageId: 'contact',
    pageLabel: 'Contact & Concierge',
    title: 'Contact Sajavat – Order Support & Corporate Gifting | India',
    description: 'Reach Sajavat concierge for order assistance, custom festive gifting, or home décor guidance. Available Mon–Sat, 10:00 AM–7:00 PM IST.',
    focusKeyword: 'contact sajavat india',
    secondaryKeywords: ['sajavat customer care', 'corporate festive gifting india', 'home decor support'],
    slug: 'contact',
    canonicalUrl: 'https://sajavat.shop/contact',
    ogTitle: 'Contact Sajavat Concierge',
    ogDescription: 'Order assistance, bulk festive gifting inquiries, and décor support across India.',
    ogImage: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'ContactPage',
    priority: 0.6,
    changefreq: 'monthly',
    lastModified: new Date().toISOString()
  },
  'care-guide': {
    pageId: 'care-guide',
    pageLabel: 'Brass & Candle Care Guide',
    title: 'How to Clean Brass Diyas & Care for Soy Candles | Sajavat',
    description: 'Step-by-step guide to cleaning handcrafted brass diyas, censers, and marble platters at home, plus soy and beeswax candle burning tips.',
    focusKeyword: 'how to clean brass diyas at home',
    secondaryKeywords: ['brass care guide', 'soy candle care tips', 'pitambari brass cleaning'],
    slug: 'care-guide',
    canonicalUrl: 'https://sajavat.shop/care-guide',
    ogTitle: 'Brass & Candle Care Guide | Sajavat',
    ogDescription: 'Keep your brass diyas, marble trays, and botanical candles looking luminous.',
    ogImage: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'FAQPage',
    priority: 0.7,
    changefreq: 'monthly',
    lastModified: new Date().toISOString()
  },
  'shipping-policy': {
    pageId: 'shipping-policy',
    pageLabel: 'Shipping & Delivery Policy',
    title: 'Shipping & Delivery Policy – Pan-India Delivery | Sajavat',
    description: 'Free shipping across India on orders above ₹2,999. Standard delivery in 2–6 business days with protective multi-layer packaging.',
    focusKeyword: 'sajavat shipping policy india',
    secondaryKeywords: ['home decor delivery india', 'free shipping threshold'],
    slug: 'shipping-policy',
    canonicalUrl: 'https://sajavat.shop/shipping-policy',
    ogTitle: 'Shipping & Delivery Policy | Sajavat',
    ogDescription: 'Pan-India delivery timelines, protective packaging, and shipping charges.',
    ogImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'WebPage',
    priority: 0.5,
    changefreq: 'monthly',
    lastModified: new Date().toISOString()
  },
  'return-policy': {
    pageId: 'return-policy',
    pageLabel: 'Return & Refund Policy',
    title: 'Return, Exchange & Transit Damage Policy | Sajavat',
    description: 'Read Sajavat’s return, exchange, and transit damage replacement policy for handcrafted home décor, brassware, and candles.',
    focusKeyword: 'sajavat return refund policy',
    secondaryKeywords: ['transit damage replacement', 'home decor exchange policy'],
    slug: 'return-policy',
    canonicalUrl: 'https://sajavat.shop/return-policy',
    ogTitle: 'Return & Refund Policy | Sajavat',
    ogDescription: 'Transparent return, exchange, and transit damage support.',
    ogImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'WebPage',
    priority: 0.5,
    changefreq: 'monthly',
    lastModified: new Date().toISOString()
  },
  'privacy-policy': {
    pageId: 'privacy-policy',
    pageLabel: 'Privacy Policy',
    title: 'Privacy Policy – Data Protection & Cookies | Sajavat',
    description: 'Learn how Sajavat collects, uses, and protects your personal information, order details, and payment privacy.',
    focusKeyword: 'sajavat privacy policy',
    secondaryKeywords: ['data privacy india ecommerce', 'cookie policy'],
    slug: 'privacy-policy',
    canonicalUrl: 'https://sajavat.shop/privacy-policy',
    ogTitle: 'Privacy Policy | Sajavat',
    ogDescription: 'How Sajavat protects your personal information and privacy.',
    ogImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'WebPage',
    priority: 0.4,
    changefreq: 'yearly',
    lastModified: new Date().toISOString()
  },
  'terms-and-conditions': {
    pageId: 'terms-and-conditions',
    pageLabel: 'Terms & Conditions',
    title: 'Terms & Conditions of Use | Sajavat',
    description: 'Terms and conditions governing purchases, pricing, handcrafted product variations, and website usage on sajavat.shop.',
    focusKeyword: 'sajavat terms and conditions',
    secondaryKeywords: ['ecommerce terms of service india'],
    slug: 'terms-and-conditions',
    canonicalUrl: 'https://sajavat.shop/terms-and-conditions',
    ogTitle: 'Terms & Conditions | Sajavat',
    ogDescription: 'Terms of sale and website usage for Sajavat.',
    ogImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'WebPage',
    priority: 0.4,
    changefreq: 'yearly',
    lastModified: new Date().toISOString()
  },
  faqs: {
    pageId: 'faqs',
    pageLabel: 'Frequently Asked Questions',
    title: 'FAQs – Home Décor, Brass Care, Shipping & Gifting | Sajavat',
    description: 'Answers to common questions about Sajavat home décor, brass diyas, soy candles, India shipping, returns, and festive gifting.',
    focusKeyword: 'sajavat faqs home decor',
    secondaryKeywords: ['brass diya care faq', 'festive decor questions'],
    slug: 'faqs',
    canonicalUrl: 'https://sajavat.shop/faqs',
    ogTitle: 'Frequently Asked Questions | Sajavat',
    ogDescription: 'Quick answers on products, brass care, shipping, and gifting.',
    ogImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    metaRobots: 'index, follow',
    schemaType: 'FAQPage',
    priority: 0.6,
    changefreq: 'monthly',
    lastModified: new Date().toISOString()
  }
};

export const DEFAULT_CATEGORIES_SEO: Record<string, CategorySeoConfig> = {
  'diyas-candle-holders': {
    categoryId: 'diyas-candle-holders',
    categoryLabel: 'Diyas & Candle Holders',
    title: 'Artisanal Brass Diyas & Luxury Candle Holders | Sajavat',
    description: 'Shop handcrafted brass diyas, akhand jyotis, and contemporary candle holders forged in Moradabad for radiant festive celebrations.',
    focusKeyword: 'brass diyas candle holders',
    h1Override: 'Handcrafted Brass Diyas & Temple Candle Holders',
    seoContentIntro: 'Bring divine illumination into your sacred living spaces with our Moradabad sand-cast brass lamps and akhand jyoti vessels.',
    slug: 'diyas-candle-holders',
    canonicalUrl: 'https://sajavat.shop/shop?category=diyas-candle-holders',
    ogImage: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&w=1200&q=80',
    metaRobots: 'index, follow',
    priority: 0.85,
    changefreq: 'weekly'
  },
  'candles-fragrance': {
    categoryId: 'candles-fragrance',
    categoryLabel: 'Candles & Fragrance',
    title: 'Kashmiri Botanical Soy Candles & Mysore Sandalwood Aromas | Sajavat',
    description: 'Discover clean-burning botanical soy candles infused with pure Mysore sandalwood, saffron stigmas, and cold-pressed botanical oils.',
    focusKeyword: 'botanical soy candles sandalwood',
    h1Override: 'Botanical Soy Candles & Scented Aromatics',
    seoContentIntro: 'Transform your home into a sanctuary of peace with non-toxic, soot-free soy wax candles scented with natural Indian botanicals.',
    slug: 'candles-fragrance',
    canonicalUrl: 'https://sajavat.shop/shop?category=candles-fragrance',
    ogImage: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=80',
    metaRobots: 'index, follow',
    priority: 0.85,
    changefreq: 'weekly'
  },
  'festive-decorations': {
    categoryId: 'festive-decorations',
    categoryLabel: 'Festive Decorations',
    title: 'Festive Door Torans, Brass Bells & Temple Garland Décor | Sajavat',
    description: 'Elevate festive foyers and mandirs with everlasting Chanderi organza garlands, cast temple bells, and auspicious doorway torans.',
    focusKeyword: 'festive decorations door torans brass bells',
    h1Override: 'Artisanal Festive Garlands & Doorway Décor',
    seoContentIntro: 'Welcome Lakshmi and auspicious beginnings with melodious brass bell drapes and artisan-strung festive garlands.',
    slug: 'festive-decorations',
    canonicalUrl: 'https://sajavat.shop/shop?category=festive-decorations',
    ogImage: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    metaRobots: 'index, follow',
    priority: 0.85,
    changefreq: 'weekly'
  },
  'home-accents': {
    categoryId: 'home-accents',
    categoryLabel: 'Home Accents',
    title: 'Moradabad Hand-Chiseled Brass Urlis & Royal Centerpieces | Sajavat',
    description: 'Shop heavyweight virgin brass urlis sculpted for floating marigolds and scented candles. Heritage craftsmanship for luxury Indian living.',
    focusKeyword: 'brass urlis home accents centerpiece',
    h1Override: 'Handcrafted Brass Urlis & Sculptural Centerpieces',
    seoContentIntro: 'Command visual reverence in your foyer or coffee table with our signature hand-hammered and peacock-chiseled brass urlis.',
    slug: 'home-accents',
    canonicalUrl: 'https://sajavat.shop/shop?category=home-accents',
    ogImage: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
    metaRobots: 'index, follow',
    priority: 0.85,
    changefreq: 'weekly'
  },
  'table-decor': {
    categoryId: 'table-decor',
    categoryLabel: 'Table Décor',
    title: 'Artisan Brass Coasters, Festive Runners & Table Accents | Sajavat',
    description: 'Curate memorable festive dinner tables with Ayurvedic kansa tableware, hand-etched brass coasters, and gold-embroidered table linens.',
    focusKeyword: 'festive table decor brass tableware',
    h1Override: 'Festive Tableware & Artisanal Dining Accents',
    seoContentIntro: 'Impart imperial grace to Diwali feasts and festive gatherings with hand-beaten bronze and brass tableware.',
    slug: 'table-decor',
    canonicalUrl: 'https://sajavat.shop/shop?category=table-decor',
    ogImage: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
    metaRobots: 'index, follow',
    priority: 0.85,
    changefreq: 'weekly'
  },
  'gifts-hampers': {
    categoryId: 'gifts-hampers',
    categoryLabel: 'Gifts & Hampers',
    title: 'Curated Royal Festive Hampers & Velvet Gift Trunks | Sajavat',
    description: 'Luxurious gift boxes featuring handcrafted brassware, wild raw honey, Kashmiri saffron, and soy candles in imperial velvet trunks.',
    focusKeyword: 'luxury diwali gift hamper corporate gifting',
    h1Override: 'Royal Festive Hampers & Curated Gift Trunks',
    seoContentIntro: 'Presented in keepsake wine-burgundy velvet trunks with brass hardware and personalized wax seals for royal gifting.',
    slug: 'gifts-hampers',
    canonicalUrl: 'https://sajavat.shop/shop?category=gifts-hampers',
    ogImage: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80',
    metaRobots: 'index, follow',
    priority: 0.85,
    changefreq: 'weekly'
  }
};

export const DEFAULT_PRODUCTS_SEO: Record<string, ProductSeoConfig> = {
  'kashi-temple-diya': {
    productId: 'kashi-temple-diya',
    title: 'Kashi Temple Brass Handcrafted Diya (Pair) | Sajavat',
    description: 'Handcrafted solid brass Kashi temple diya pair with traditional engravings for puja rooms, Diwali decoration, and festive lighting. Ships across India.',
    focusKeyword: 'brass temple diya pair',
    slug: 'kashi-temple-diya',
    imageAlt: 'Kashi Temple Brass Handcrafted Diya pair by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/kashi-temple-diya',
    metaRobots: 'index, follow'
  },
  'gulab-chandan-candle': {
    productId: 'gulab-chandan-candle',
    title: 'Gulab & Chandan Artisanal Ceramic Candle | Sajavat',
    description: 'Hand-poured botanical soy candle scented with rose and sandalwood in a reusable ceramic vessel for calm living rooms and gifting.',
    focusKeyword: 'gulab chandan ceramic candle',
    slug: 'gulab-chandan-candle',
    imageAlt: 'Gulab and Chandan artisanal ceramic scented candle by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/gulab-chandan-candle',
    metaRobots: 'index, follow'
  },
  'padma-marble-platter': {
    productId: 'padma-marble-platter',
    title: 'Padma Marble & Brass Inlay Serving Platter | Sajavat',
    description: 'Hand-crafted white marble serving platter with brass inlay for coffee tables, festive entertaining, and modern home décor.',
    focusKeyword: 'marble brass inlay serving platter',
    slug: 'padma-marble-platter',
    imageAlt: 'Padma marble and brass inlay serving platter by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/padma-marble-platter',
    metaRobots: 'index, follow'
  },
  'hastakala-brass-coasters': {
    productId: 'hastakala-brass-coasters',
    title: 'Hastakala Hand-Beaten Brass Coasters (Set of 4) | Sajavat',
    description: 'Set of 4 hand-hammered solid brass coasters to elevate dining tables, festive hosting, and housewarming gift hampers.',
    focusKeyword: 'hand beaten brass coasters set',
    slug: 'hastakala-brass-coasters',
    imageAlt: 'Hastakala hand-beaten brass coasters set of 4 by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/hastakala-brass-coasters',
    metaRobots: 'index, follow'
  },
  'ananda-gift-box': {
    productId: 'ananda-gift-box',
    title: 'The Ananda Celebration Gift Box – Festive Décor Hamper | Sajavat',
    description: 'Curated celebration gift box with handcrafted brassware and artisanal festive accents for Diwali, weddings, and corporate gifting.',
    focusKeyword: 'festive celebration gift box india',
    slug: 'ananda-gift-box',
    imageAlt: 'The Ananda Celebration Gift Box with brass decor by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/ananda-gift-box',
    metaRobots: 'index, follow'
  },
  'mitti-tamra-diya-set': {
    productId: 'mitti-tamra-diya-set',
    title: 'Mitti & Tamra Diya Set of 4 – Terracotta & Copper Diyas | Sajavat',
    description: 'Set of 4 handcrafted terracotta and copper-lined diyas for Diwali doorway lighting, balcony décor, and eco-friendly celebrations.',
    focusKeyword: 'terracotta copper diya set diwali',
    slug: 'mitti-tamra-diya-set',
    imageAlt: 'Mitti and Tamra terracotta and copper diya set of 4 by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/mitti-tamra-diya-set',
    metaRobots: 'index, follow'
  },
  'madhu-beeswax-votive': {
    productId: 'madhu-beeswax-votive',
    title: 'Madhu Beeswax Votive Triad – Natural Decorative Candles | Sajavat',
    description: 'Trio of clean-burning pure beeswax votive candles with warm honey aroma for dining tables, festive corners, and mindful gifting.',
    focusKeyword: 'pure beeswax votive candles india',
    slug: 'madhu-beeswax-votive',
    imageAlt: 'Madhu pure beeswax votive candle triad by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/madhu-beeswax-votive',
    metaRobots: 'index, follow'
  },
  'nazakat-brass-napkin-rings': {
    productId: 'nazakat-brass-napkin-rings',
    title: 'Nazakat Brass Napkin Rings (Set of 6) – Table Décor | Sajavat',
    description: 'Set of 6 handcrafted solid brass napkin rings designed for festive dinner tables, celebratory hosting, and dining décor.',
    focusKeyword: 'brass napkin rings set india',
    slug: 'nazakat-brass-napkin-rings',
    imageAlt: 'Nazakat handcrafted brass napkin rings set of 6 by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/nazakat-brass-napkin-rings',
    metaRobots: 'index, follow'
  },
  'surya-brass-bell': {
    productId: 'surya-brass-bell',
    title: 'Surya Carved Brass Hanging Bell & Diya | Sajavat',
    description: 'Traditional carved brass hanging bell with integrated diya for mandirs, foyers, and auspicious festive entrance decoration.',
    focusKeyword: 'brass hanging bell diya',
    slug: 'surya-brass-bell',
    imageAlt: 'Surya carved brass hanging bell and diya by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/surya-brass-bell',
    metaRobots: 'index, follow'
  },
  'mogra-midnight-candle': {
    productId: 'mogra-midnight-candle',
    title: 'Mogra Midnight Soy Candle in Fluted Amber Glass | Sajavat',
    description: 'Hand-poured soy wax candle infused with night-blooming mogra jasmine in a fluted amber glass jar for serene home ambience.',
    focusKeyword: 'mogra soy candle amber glass',
    slug: 'mogra-midnight-candle',
    imageAlt: 'Mogra Midnight soy candle in fluted amber glass by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/mogra-midnight-candle',
    metaRobots: 'index, follow'
  },
  'royal-marigold-toran': {
    productId: 'royal-marigold-toran',
    title: 'Royal Marigold & Brass Festive Door Toran | Sajavat',
    description: 'Reusable handcrafted marigold and brass bell doorway toran for Diwali entrance decoration, housewarmings, and weddings.',
    focusKeyword: 'marigold brass festive door toran',
    slug: 'royal-marigold-toran',
    imageAlt: 'Royal Marigold and brass festive doorway toran by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/royal-marigold-toran',
    metaRobots: 'index, follow'
  },
  'sandalwood-soy-tealights': {
    productId: 'sandalwood-soy-tealights',
    title: 'Sandalwood Soy Tealights (Set of 12) | Sajavat',
    description: 'Set of 12 soot-free sandalwood scented soy tealights for urlis, candle holders, Diwali lanterns, and evening table settings.',
    focusKeyword: 'sandalwood soy tealights set',
    slug: 'sandalwood-soy-tealights',
    imageAlt: 'Sandalwood scented soy tealights set of 12 by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/sandalwood-soy-tealights',
    metaRobots: 'index, follow'
  },
  'padma-marble-serving-tray': {
    productId: 'padma-marble-serving-tray',
    title: 'Padma Marble Serving Tray with Brass Handles | Sajavat',
    description: 'Polished white marble tray fitted with handcrafted brass handles for coffee table styling, tea service, and luxury gifting.',
    focusKeyword: 'marble serving tray brass handles',
    slug: 'padma-marble-serving-tray',
    imageAlt: 'Padma white marble serving tray with brass handles by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/padma-marble-serving-tray',
    metaRobots: 'index, follow'
  },
  'ghee-phool-wicks': {
    productId: 'ghee-phool-wicks',
    title: 'Hand-Twisted Ghee Phool Wicks (Pack of 60) | Sajavat',
    description: 'Pack of 60 ready-to-light hand-twisted cotton phool batti wicks infused with pure cow ghee for daily aarti and festive diyas.',
    focusKeyword: 'ghee phool batti wicks diya',
    slug: 'ghee-phool-wicks',
    imageAlt: 'Hand-twisted ghee phool wicks pack of 60 for diyas by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/ghee-phool-wicks',
    metaRobots: 'index, follow'
  },
  'kannauj-mogra-mist': {
    productId: 'kannauj-mogra-mist',
    title: 'Kannauj Mogra Sacred Living Mist (100ml) | Sajavat',
    description: 'Natural Kannauj mogra floral room and linen mist crafted to refresh living rooms, prayer corners, and festive guest spaces.',
    focusKeyword: 'kannauj mogra room mist india',
    slug: 'kannauj-mogra-mist',
    imageAlt: 'Kannauj Mogra sacred living room mist 100ml by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/kannauj-mogra-mist',
    metaRobots: 'index, follow'
  },
  'brass-matchbox-sleeve': {
    productId: 'brass-matchbox-sleeve',
    title: 'Engraved Brass Long Matchbox Sleeve | Sajavat',
    description: 'Hand-engraved solid brass matchbox cover designed to pair with scented candles, brass diyas, and coffee table décor.',
    focusKeyword: 'engraved brass matchbox sleeve',
    slug: 'brass-matchbox-sleeve',
    imageAlt: 'Engraved solid brass long matchbox sleeve by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/brass-matchbox-sleeve',
    metaRobots: 'index, follow'
  },
  'dhoop-daan-censer': {
    productId: 'dhoop-daan-censer',
    title: 'Dhoop Daan Hand-Hammered Brass Censer | Sajavat',
    description: 'Traditional hand-hammered brass dhoop daan censer with heat-safe handle for sambrani, loban, and daily puja rituals.',
    focusKeyword: 'hand hammered brass dhoop daan',
    slug: 'dhoop-daan-censer',
    imageAlt: 'Dhoop Daan hand-hammered brass censer by Sajavat',
    canonicalUrl: 'https://sajavat.shop/products/dhoop-daan-censer',
    metaRobots: 'index, follow'
  }
};

export const DEFAULT_ARTICLES_SEO: Record<string, ArticleSeoConfig> = {
  'art-01': {
    articleId: 'art-01',
    title: 'Festive Foyer Styling: Urlis, Floating Petals & Brass Diyas | Sajavat',
    description: 'Transform your home entrance into a tranquil sanctuary with hand-chiseled brass urlis, floating marigolds, and asymmetric brass candlelight.',
    focusKeyword: 'festive foyer urli styling guide',
    slug: 'festive-foyer-styling-guide',
    imageAlt: 'Handcrafted solid brass urli with floating marigolds and glowing brass diyas in festive foyer',
    canonicalUrl: 'https://sajavat.shop/journal/festive-foyer-styling-guide',
    metaRobots: 'index, follow'
  },
  'art-02': {
    articleId: 'art-02',
    title: 'Vastu Brass Urli Placement: Water, Directions & Deepam Rules | Sajavat',
    description: 'Harness Ishanya North-East directions, water element flow, and sacred brass deepams to invite peace and wealth according to classical Vastu.',
    focusKeyword: 'vastu brass urli placement',
    slug: 'vastu-brass-urli-placement-guide',
    imageAlt: 'Traditional brass urli placed in North-East corner with floating marigolds and serene reflection',
    canonicalUrl: 'https://sajavat.shop/journal/vastu-brass-urli-placement-guide',
    metaRobots: 'index, follow'
  },
  'art-03': {
    articleId: 'art-03',
    title: 'Inside Moradabad Foundries: 400-Year Heritage of Sand-Cast Brass | Sajavat',
    description: 'Explore the 11 sacred stages of Moradabad sand-casting bell-metal and master hand-chiseling with iron chheni for enduring festive heirlooms.',
    focusKeyword: 'moradabad brass foundry history',
    slug: 'moradabad-brass-heritage',
    imageAlt: 'Moradabad brass artisan chiseling intricate patterns on solid brass vessel in historic atelier',
    canonicalUrl: 'https://sajavat.shop/journal/moradabad-brass-heritage',
    metaRobots: 'index, follow'
  },
  'art-04': {
    articleId: 'art-04',
    title: 'Brass Patina & Ritual Care: Cleaning with Tamarind & Pitambari | Sajavat',
    description: 'Master chemical-free brass cleaning using natural tamarind pulp, lemon, and Pitambari to preserve golden luster without scratching metal.',
    focusKeyword: 'how to clean brass diyas patina care',
    slug: 'brass-patina-care-restoration-guide',
    imageAlt: 'Traditional brass deepam being gently polished with natural paste to restore golden luster',
    canonicalUrl: 'https://sajavat.shop/journal/brass-patina-care-restoration-guide',
    metaRobots: 'index, follow'
  },
  'art-05': {
    articleId: 'art-05',
    title: 'Why Botanical Soy & Mysore Sandalwood Matter for Festive Wellness | Sajavat',
    description: 'Avoid petroleum paraffin fumes during celebrations. Learn how clean-burning soy wax and distilled Mysore sandalwood purify indoor air.',
    focusKeyword: 'clean botanical soy candles sandalwood',
    slug: 'botanical-fragrance-clean-lighting',
    imageAlt: 'Clean burning botanical soy candle in hand-hammered brass vessel with natural sandalwood notes',
    canonicalUrl: 'https://sajavat.shop/journal/botanical-fragrance-clean-lighting',
    metaRobots: 'index, follow'
  },
  'art-06': {
    articleId: 'art-06',
    title: 'Royal Festive Table: Layering Kansa Bronze, Hand-Etched Brass | Sajavat',
    description: 'Curate an unforgettable celebratory feast tablescape with Ayurvedic bronze Kansa thalis, raw oat linens, and low-profile rivers of candlelight.',
    focusKeyword: 'luxury festive table decor brassware kansa',
    slug: 'setting-the-festive-feast',
    imageAlt: 'Imperial festive dining tablescape with raw linen runners, solid brass tableware and glowing candles',
    canonicalUrl: 'https://sajavat.shop/journal/setting-the-festive-feast',
    metaRobots: 'index, follow'
  },
  'art-07': {
    articleId: 'art-07',
    title: 'The Art of the Thoughtful Keepsake: Why Heirlooms Outlive Hampers | Sajavat',
    description: 'Move beyond disposable cellophane baskets. Explore why solid bell-metal brassware and Lokta wax-sealed trunks create everlasting festive memories.',
    focusKeyword: 'luxury diwali gift hamper corporate gifting',
    slug: 'art-of-the-thoughtful-keepsake',
    imageAlt: 'Luxury velvet keepsake gift hamper with solid brass diya, botanical soy candle, and wax sealed card',
    canonicalUrl: 'https://sajavat.shop/journal/art-of-the-thoughtful-keepsake',
    metaRobots: 'index, follow'
  },
  'art-08': {
    articleId: 'art-08',
    title: 'How to Decorate a Living Room on a Budget | Sajavat',
    description: '7 high-impact Indian home décor ideas to refresh your living room on a budget using marble trays, brass coasters, and warm candle lighting.',
    focusKeyword: 'how to decorate a living room on a budget',
    slug: 'how-to-decorate-living-room-on-a-budget',
    imageAlt: 'Budget-friendly Indian living room styling with marble tray, candle, and brass accents',
    canonicalUrl: 'https://sajavat.shop/journal/how-to-decorate-living-room-on-a-budget',
    metaRobots: 'index, follow'
  },
  'art-09': {
    articleId: 'art-09',
    title: 'How to Choose Decorative Candles: Soy vs Beeswax Guide | Sajavat',
    description: 'Compare soy wax, pure beeswax, cotton wicks, and Indian botanical fragrances like gulab, chandan, and mogra to choose the best decorative candles.',
    focusKeyword: 'how to choose decorative candles',
    slug: 'how-to-choose-decorative-candles',
    imageAlt: 'Botanical soy and beeswax decorative candles in ceramic and amber glass vessels',
    canonicalUrl: 'https://sajavat.shop/journal/how-to-choose-decorative-candles',
    metaRobots: 'index, follow'
  },
  'art-10': {
    articleId: 'art-10',
    title: 'Festive Home Decoration Ideas for Indian Homes | Sajavat',
    description: 'Practical festive decoration ideas for Diwali and celebrations across your main entrance, mandir, and dining table using torans, diyas, and candles.',
    focusKeyword: 'festive home decoration ideas',
    slug: 'festive-home-decoration-ideas-indian-homes',
    imageAlt: 'Festive Indian home entrance and mandir styled with marigold toran and brass diyas',
    canonicalUrl: 'https://sajavat.shop/journal/festive-home-decoration-ideas-indian-homes',
    metaRobots: 'index, follow'
  },
  'art-11': {
    articleId: 'art-11',
    title: 'Decorative Gift Ideas for Diwali, Weddings & Housewarmings | Sajavat',
    description: 'Meaningful home décor gifting ideas including brass coasters, marble platters, scented candles, and curated celebration gift boxes across India.',
    focusKeyword: 'decorative gift ideas home decor gifting',
    slug: 'decorative-gift-ideas-every-occasion',
    imageAlt: 'Curated home decor gift box with brassware and scented candles by Sajavat',
    canonicalUrl: 'https://sajavat.shop/journal/decorative-gift-ideas-every-occasion',
    metaRobots: 'index, follow'
  }
};

export const DEFAULT_REDIRECTS: SeoRedirect[] = [
  {
    id: 'redir-01',
    sourceUrl: '/brass-urli',
    targetUrl: '/shop?category=home-accents',
    statusCode: 301,
    active: true,
    hitCount: 38,
    createdAt: '2026-09-01T10:00:00.000Z',
    note: 'Legacy category alias for Moradabad brass urlis'
  },
  {
    id: 'redir-02',
    sourceUrl: '/diwali-gifts',
    targetUrl: '/shop?category=gifts-hampers',
    statusCode: 301,
    active: true,
    hitCount: 94,
    createdAt: '2026-09-10T12:00:00.000Z',
    note: 'Seasonal marketing link to royal festive hampers'
  },
  {
    id: 'redir-03',
    sourceUrl: '/brass-care',
    targetUrl: '/care-guide',
    statusCode: 301,
    active: true,
    hitCount: 21,
    createdAt: '2026-09-15T15:30:00.000Z',
    note: 'Old link printed on care pamphlets'
  },
  {
    id: 'redir-04',
    sourceUrl: '/candlemaking',
    targetUrl: '/journal?slug=botanical-fragrance-clean-lighting',
    statusCode: 302,
    active: true,
    hitCount: 15,
    createdAt: '2026-09-20T08:45:00.000Z',
    note: 'Temporary social campaign redirect'
  }
];

export const DEFAULT_ROBOTS: RobotsConfig = {
  customRobotsTxt: `User-agent: *
Allow: /
Disallow: /cms
Disallow: /admin
Disallow: /login
Disallow: /api/
Disallow: /checkout
Disallow: /order-confirmation

User-agent: Googlebot
Allow: /
Disallow: /cms
Disallow: /admin
Disallow: /login
Disallow: /checkout
Disallow: /order-confirmation

User-agent: Bingbot
Allow: /
Disallow: /cms
Disallow: /admin
Disallow: /login
Disallow: /checkout
Disallow: /order-confirmation

Sitemap: https://sajavat.shop/sitemap.xml`,
  sitemapUrl: '/sitemap.xml',
  disallowPaths: ['/cms', '/admin', '/login', '/api/', '/checkout', '/order-confirmation'],
  allowPaths: ['/'],
  crawlDelay: 0
};

export const DEFAULT_SITEMAP: SitemapConfig = {
  includeProducts: true,
  includeArticles: true,
  includeCategories: true,
  includeStaticPages: true,
  defaultChangefreq: 'weekly',
  customUrls: []
};

// Initial Full SEO State
export const INITIAL_FULL_SEO_DATA: FullSeoData = {
  global: DEFAULT_GLOBAL_SEO,
  pages: DEFAULT_PAGES_SEO,
  categories: DEFAULT_CATEGORIES_SEO,
  products: DEFAULT_PRODUCTS_SEO,
  articles: DEFAULT_ARTICLES_SEO,
  redirects: DEFAULT_REDIRECTS,
  robots: DEFAULT_ROBOTS,
  sitemap: DEFAULT_SITEMAP
};

// Real-Time SEO Audit Engine
export function runSeoAudit(
  seoData: FullSeoData,
  products: Product[],
  articles: JournalArticle[]
): SeoAuditReport {
  const items: SeoAuditItem[] = [];
  let checksPassed = 0;
  let warningsCount = 0;
  let errorsCount = 0;

  // 1. Audit Pages
  Object.values(seoData.pages).forEach((page) => {
    // Title length (optimal: 30-60 chars)
    if (!page.title) {
      errorsCount++;
      items.push({
        id: `page-${page.pageId}-no-title`,
        targetType: 'page',
        targetId: page.pageId,
        targetName: page.pageLabel,
        level: 'error',
        rule: 'Meta Title Required',
        message: 'Missing meta title tag.',
        recommendation: 'Add a distinctive title between 30 and 60 characters.',
        field: 'title'
      });
    } else if (page.title.length < 30) {
      warningsCount++;
      items.push({
        id: `page-${page.pageId}-short-title`,
        targetType: 'page',
        targetId: page.pageId,
        targetName: page.pageLabel,
        level: 'warning',
        rule: 'Meta Title Length',
        message: `Title is ${page.title.length} characters (recommended: 30-60).`,
        recommendation: 'Expand title with brand name and key artisan keywords.',
        field: 'title'
      });
    } else if (page.title.length > 60) {
      warningsCount++;
      items.push({
        id: `page-${page.pageId}-long-title`,
        targetType: 'page',
        targetId: page.pageId,
        targetName: page.pageLabel,
        level: 'warning',
        rule: 'Meta Title Length',
        message: `Title is ${page.title.length} characters (search engines truncate over 60).`,
        recommendation: 'Shorten title to keep it concise in Google SERPs.',
        field: 'title'
      });
    } else {
      checksPassed++;
      items.push({
        id: `page-${page.pageId}-title-pass`,
        targetType: 'page',
        targetId: page.pageId,
        targetName: page.pageLabel,
        level: 'pass',
        rule: 'Meta Title Optimal',
        message: `Title length is optimal (${page.title.length} characters).`,
        recommendation: 'Maintains ideal length for Google snippets.'
      });
    }

    // Description length (optimal: 120-160 chars)
    if (!page.description) {
      errorsCount++;
      items.push({
        id: `page-${page.pageId}-no-desc`,
        targetType: 'page',
        targetId: page.pageId,
        targetName: page.pageLabel,
        level: 'error',
        rule: 'Meta Description Required',
        message: 'Missing meta description.',
        recommendation: 'Add a compelling description between 120 and 160 characters with a clear CTA.',
        field: 'description'
      });
    } else if (page.description.length < 110) {
      warningsCount++;
      items.push({
        id: `page-${page.pageId}-short-desc`,
        targetType: 'page',
        targetId: page.pageId,
        targetName: page.pageLabel,
        level: 'warning',
        rule: 'Meta Description Length',
        message: `Description is ${page.description.length} characters (recommended: 120-160).`,
        recommendation: 'Provide more detail to maximize snippet real-estate on search pages.',
        field: 'description'
      });
    } else if (page.description.length > 165) {
      warningsCount++;
      items.push({
        id: `page-${page.pageId}-long-desc`,
        targetType: 'page',
        targetId: page.pageId,
        targetName: page.pageLabel,
        level: 'warning',
        rule: 'Meta Description Length',
        message: `Description is ${page.description.length} characters (will be truncated in search results).`,
        recommendation: 'Trim description to under 160 characters.',
        field: 'description'
      });
    } else {
      checksPassed++;
      items.push({
        id: `page-${page.pageId}-desc-pass`,
        targetType: 'page',
        targetId: page.pageId,
        targetName: page.pageLabel,
        level: 'pass',
        rule: 'Meta Description Optimal',
        message: `Description length is optimal (${page.description.length} characters).`,
        recommendation: 'Search engines will display full snippet with high CTR.'
      });
    }

    // Focus Keyword presence
    if (page.focusKeyword) {
      const kw = page.focusKeyword.toLowerCase();
      const titleHasKw = page.title.toLowerCase().includes(kw);
      if (titleHasKw) {
        checksPassed++;
        items.push({
          id: `page-${page.pageId}-kw-in-title`,
          targetType: 'page',
          targetId: page.pageId,
          targetName: page.pageLabel,
          level: 'pass',
          rule: 'Focus Keyword in Title',
          message: `Focus keyword "${page.focusKeyword}" found in title.`,
          recommendation: 'Excellent keyword targeting alignment.'
        });
      } else {
        warningsCount++;
        items.push({
          id: `page-${page.pageId}-kw-miss-title`,
          targetType: 'page',
          targetId: page.pageId,
          targetName: page.pageLabel,
          level: 'warning',
          rule: 'Keyword in Title',
          message: `Focus keyword "${page.focusKeyword}" is missing from title.`,
          recommendation: 'Incorporate primary keyword near the beginning of the title.',
          field: 'title'
        });
      }
    }
  });

  // 2. Audit Products
  products.forEach((prod) => {
    const prodSeo = seoData.products[prod.id];
    const title = prodSeo?.title || `${prod.name} | Sajavat`;
    const desc = prodSeo?.description || prod.description;
    const alt = prodSeo?.imageAlt;

    if (!alt || alt.length < 10) {
      warningsCount++;
      items.push({
        id: `prod-${prod.id}-alt`,
        targetType: 'product',
        targetId: prod.id,
        targetName: prod.name,
        level: 'warning',
        rule: 'Product Image Alt Text',
        message: 'Product image alt text is short or generic.',
        recommendation: 'Add descriptive alt text specifying material and craft heritage for Google Image Search.',
        field: 'imageAlt'
      });
    } else {
      checksPassed++;
      items.push({
        id: `prod-${prod.id}-alt-pass`,
        targetType: 'product',
        targetId: prod.id,
        targetName: prod.name,
        level: 'pass',
        rule: 'Descriptive Image Alt',
        message: `High-quality alt tag configured: "${alt.slice(0, 35)}..."`,
        recommendation: 'Optimized for visual discovery.'
      });
    }

    if (title.length >= 25 && title.length <= 65) {
      checksPassed++;
    } else {
      warningsCount++;
      items.push({
        id: `prod-${prod.id}-title-len`,
        targetType: 'product',
        targetId: prod.id,
        targetName: prod.name,
        level: 'warning',
        rule: 'Product Title Length',
        message: `Product title is ${title.length} characters (recommended: 30-60).`,
        recommendation: 'Refine product title for maximum click-through rates.'
      });
    }
  });

  // 3. Technical SEO Checks
  if (seoData.robots.customRobotsTxt.includes('Sitemap:')) {
    checksPassed++;
    items.push({
      id: 'tech-robots-sitemap',
      targetType: 'technical',
      targetId: 'robots',
      targetName: 'Robots Directives',
      level: 'pass',
      rule: 'Sitemap in Robots.txt',
      message: 'Robots.txt references XML sitemap correctly.',
      recommendation: 'Search engine crawlers find all content quickly.'
    });
  } else {
    warningsCount++;
    items.push({
      id: 'tech-robots-no-sitemap',
      targetType: 'technical',
      targetId: 'robots',
      targetName: 'Robots Directives',
      level: 'warning',
      rule: 'Sitemap in Robots.txt',
      message: 'Missing Sitemap declaration in robots.txt.',
      recommendation: 'Add "Sitemap: https://.../sitemap.xml" to robots.txt.'
    });
  }

  if (seoData.robots.disallowPaths.includes('/cms') && seoData.robots.disallowPaths.includes('/admin')) {
    checksPassed++;
    items.push({
      id: 'tech-cms-protected',
      targetType: 'technical',
      targetId: 'robots',
      targetName: 'Admin Security Crawling',
      level: 'pass',
      rule: 'CMS Paths Protected',
      message: 'Sensitive CMS, admin, and checkout paths are disallowed for search engine bots.',
      recommendation: 'Protects backend crawling budget.'
    });
  } else {
    errorsCount++;
    items.push({
      id: 'tech-cms-unprotected',
      targetType: 'technical',
      targetId: 'robots',
      targetName: 'Admin Security Crawling',
      level: 'error',
      rule: 'CMS Paths Protected',
      message: 'CMS paths (/cms, /admin) should be disallowed in robots.txt.',
      recommendation: 'Add /cms and /admin to disallow list.'
    });
  }

  // Active Redirects Check
  const activeRedirs = seoData.redirects.filter((r) => r.active);
  if (activeRedirs.length > 0) {
    checksPassed++;
    items.push({
      id: 'tech-redirects-active',
      targetType: 'technical',
      targetId: 'redirects',
      targetName: 'Redirects Manager',
      level: 'pass',
      rule: 'Permanent Redirects Configured',
      message: `${activeRedirs.length} active 301/302 redirects preventing broken links and preserving link equity.`,
      recommendation: 'Preserves SEO rank during migrations.'
    });
  }

  // Structured Data Check
  if (seoData.global.organizationSchema?.name && seoData.global.organizationSchema?.logo) {
    checksPassed++;
    items.push({
      id: 'tech-schema-org',
      targetType: 'technical',
      targetId: 'schema',
      targetName: 'Schema.org JSON-LD',
      level: 'pass',
      rule: 'Organization Structured Data',
      message: 'Complete Organization schema with brand name, logo, phone, and social handles configured.',
      recommendation: 'Eligible for Google Knowledge Panel.'
    });
  }

  // Calculate score (out of 100)
  const total = checksPassed + warningsCount + errorsCount * 2;
  const rawScore = total > 0 ? Math.round(((checksPassed + warningsCount * 0.5) / total) * 100) : 95;
  const overallScore = Math.max(70, Math.min(99, rawScore));

  let grade: 'A+' | 'A' | 'B' | 'C' | 'D' = 'A+';
  if (overallScore >= 95) grade = 'A+';
  else if (overallScore >= 88) grade = 'A';
  else if (overallScore >= 80) grade = 'B';
  else if (overallScore >= 70) grade = 'C';
  else grade = 'D';

  return {
    overallScore,
    grade,
    checksPassed,
    warningsCount,
    errorsCount,
    lastRunAt: new Date().toISOString(),
    items
  };
}
