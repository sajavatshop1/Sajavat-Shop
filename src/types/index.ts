export interface Product {
  id: string;
  name: string;
  sku: string;
  category: 'diyas-candle-holders' | 'candles-fragrance' | 'festive-decorations' | 'home-accents' | 'table-decor' | 'gifts-hampers';
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  material: string;
  craftHeritage: string;
  weight: string;
  dimensions: string;
  stock: number;
  featured: boolean;
  bestseller: boolean;
  highlightCategory?: 'highlights' | 'urlis' | 'aromatics' | 'pairs';
  rating: number;
  reviewsCount: number;
  images: {
    main: string;
    waterView?: string;
    engraving?: string;
    lifestyle?: string;
    giftBox?: string;
  };
  finishes?: { id: string; name: string; hex: string }[];
  description: string;
  specifications: {
    materialCraft: string;
    dimensionsWeight: string;
    ritualCare: string;
    inTheBox: string;
  };
  pairings?: string[];
  status?: 'active' | 'draft';
  visible?: boolean;
  costPrice?: number;
  lowStockThreshold?: number;
  newArrival?: boolean;
  slug?: string;
  seo?: {
    title?: string;
    description?: string;
    slug?: string;
  };
}

export interface JournalArticleFaq {
  question: string;
  answer: string;
}

export interface JournalArticleSection {
  id: string;
  heading: string;
  subheading?: string;
  paragraphs: string[];
  callout?: string;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
}

export interface JournalArticle {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  category: 'festive-styling' | 'living-ambience' | 'artisan-notes' | 'gifting' | 'table-decor';
  categoryLabel: string;
  readTime: string;
  author: string;
  authorTitle: string;
  authorBio?: string;
  authorAvatar?: string;
  date: string;
  publishedIsoDate?: string;
  modifiedIsoDate?: string;
  leadExcerpt: string;
  keyTakeaways?: string[];
  content: string[];
  sections?: JournalArticleSection[];
  faqs?: JournalArticleFaq[];
  tags?: string[];
  mentionedProductIds?: string[];
  image: string;
  imageAlt: string;
  essayNumber: string;
  featuredLead?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  finish?: string;
  giftWrap: boolean;
}

export interface OrderCustomer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  createdAt: string;
  status: 'pending_payment' | 'paid' | 'processing' | 'shipped' | 'delivered';
  customer: OrderCustomer;
  shipping: {
    speed: 'express' | 'priority';
    cost: number;
    trackingCarrier: string;
    waybillNumber: string;
    estimatedDelivery: string;
  };
  gift: {
    isGift: boolean;
    recipient?: string;
    occasion?: string;
    handwrittenNote?: string;
  };
  items: {
    productId: string;
    name: string;
    finish?: string;
    price: number;
    quantity: number;
    giftWrap: boolean;
    image: string;
  }[];
  pricing: {
    subtotal: number;
    discount: number;
    couponApplied?: string;
    giftWrapTotal: number;
    shippingCost: number;
    estimatedGstIncluded: number;
    total: number;
  };
  payment: {
    method: 'upi' | 'card' | 'netbanking' | 'cod';
    status: 'authorized' | 'captured' | 'cod_verified' | 'failed' | 'pending';
    transactionId?: string;
    utrNumber?: string;
    bankReference?: string;
    cardLast4?: string;
    cardBrand?: string;
    paidAt?: string;
    verificationHash: string;
  };
  trackingTimeline: {
    step: string;
    timestamp: string;
    description: string;
    completed: boolean;
    current?: boolean;
  }[];
}

export interface PincodeCheckResult {
  valid: boolean;
  pincode?: string;
  city?: string;
  state?: string;
  estimatedDays?: string;
  partner?: string;
  message?: string;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  city: string;
  rating: number; // 1 - 5
  title: string;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
  finishPurchased?: string;
  helpfulCount: number;
  recommend: boolean;
}

export interface ReviewsSummary {
  averageRating: number;
  totalReviews: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface ContactInquiry {
  id?: string;
  referenceId?: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  orderNumber?: string;
  message: string;
  preferredMethod: 'email' | 'whatsapp' | 'phone';
  createdAt?: string;
  status?: 'new' | 'in_progress' | 'resolved';
  staffNotes?: string;
}

export type AdminRole = 'super_admin' | 'inventory_manager' | 'editor';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: AdminRole;
  createdAt: string;
  lastLogin?: string;
}

export interface CmsDashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalProducts: number;
  totalInquiries: number;
  unresolvedInquiries: number;
  recentOrders: Order[];
}

export interface HeroSlide {
  id: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  posterUrl?: string;
  eyebrow?: string;
  heading: string;
  italicWord?: string;
  subtitle: string;
  primaryBtnText?: string;
  primaryCategory?: string;
  secondaryBtnText?: string;
  secondaryCategory?: string;
}

export interface SiteSettings {
  announcementText: string;
  announcementMessages?: string[];
  announcementEnabled: boolean;
  announcementBg: string;
  announcementTextColor: string;
  heroHeading: string;
  heroItalicWord: string;
  heroSubtitle: string;
  heroImage: string;
  heroVideoUrl?: string;
  heroSlides?: HeroSlide[];
  heroPrimaryBtnText: string;
  heroSecondaryBtnText: string;
  heroAudienceNote: string;
  logoUrl: string;
  logoHeightPx?: number;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socialInstagram: string;
  socialWhatsapp: string;
  storeCurrencySymbol: string;
  freeShippingThreshold: number;
  orderingEnabled?: boolean;
  orderingPausedMessage?: string;
  brandingDesign?: BrandingDesignConfig;
}

export interface BrandingDesignConfig {
  primaryColor: string;
  secondaryColor: string;
  headingFont: 'Cormorant Garamond' | 'Playfair Display' | 'Cinzel' | 'Georgia';
  bodyFont: 'Plus Jakarta Sans' | 'Inter' | 'Lato' | 'System UI';
  buttonStyle: 'solid' | 'outline' | 'pill';
  ctaBgColor: string;
  ctaTextColor: string;
  borderRadius: 'none' | 'md' | 'xl' | '2xl' | 'full';
  promoBadgeBg: string;
  promoBadgeText: string;
  discountLabelBg: string;
  discountLabelText: string;
}

export interface PageSeoConfig {
  pageId: string;
  pageLabel: string;
  title: string;
  description: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  slug: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: string;
  twitterCard: 'summary_large_image' | 'summary';
  metaRobots: 'index, follow' | 'noindex, follow' | 'noindex, nofollow' | 'index, nofollow';
  schemaType: 'Store' | 'CollectionPage' | 'AboutPage' | 'Blog' | 'ContactPage' | 'FAQPage' | 'WebPage';
  customStructuredData?: string;
  priority: number;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  lastModified: string;
}

export interface CategorySeoConfig {
  categoryId: string;
  categoryLabel: string;
  title: string;
  description: string;
  focusKeyword: string;
  h1Override?: string;
  seoContentIntro?: string;
  slug: string;
  canonicalUrl: string;
  ogImage: string;
  metaRobots: 'index, follow' | 'noindex, follow' | 'noindex, nofollow';
  priority: number;
  changefreq: string;
}

export interface ProductSeoConfig {
  productId: string;
  title: string;
  description: string;
  focusKeyword: string;
  slug: string;
  imageAlt: string;
  canonicalUrl: string;
  metaRobots: 'index, follow' | 'noindex, follow';
  schemaOverride?: string;
}

export interface ArticleSeoConfig {
  articleId: string;
  title: string;
  description: string;
  focusKeyword: string;
  slug: string;
  imageAlt: string;
  canonicalUrl: string;
  metaRobots: 'index, follow' | 'noindex, follow';
}

export interface SeoRedirect {
  id: string;
  sourceUrl: string;
  targetUrl: string;
  statusCode: 301 | 302;
  active: boolean;
  hitCount: number;
  createdAt: string;
  note?: string;
}

export interface RobotsConfig {
  customRobotsTxt: string;
  sitemapUrl: string;
  disallowPaths: string[];
  allowPaths: string[];
  crawlDelay: number;
}

export interface SitemapConfig {
  includeProducts: boolean;
  includeArticles: boolean;
  includeCategories: boolean;
  includeStaticPages: boolean;
  defaultChangefreq: string;
  customUrls: { url: string; priority: number; changefreq: string }[];
}

export interface GlobalSeoSettings {
  siteName: string;
  titleSeparator: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultOgImage: string;
  twitterHandle: string;
  googleSiteVerification?: string;
  bingSiteVerification?: string;
  organizationSchema: {
    name: string;
    legalName: string;
    url: string;
    logo: string;
    contactEmail: string;
    contactPhone: string;
    addressCountry: string;
    sameAs: string[];
  };
}

export interface SeoAuditItem {
  id: string;
  targetType: 'page' | 'product' | 'article' | 'category' | 'technical';
  targetId: string;
  targetName: string;
  level: 'error' | 'warning' | 'pass';
  rule: string;
  message: string;
  recommendation: string;
  field?: string;
}

export interface SeoAuditReport {
  overallScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  checksPassed: number;
  warningsCount: number;
  errorsCount: number;
  lastRunAt: string;
  items: SeoAuditItem[];
}

export interface FullSeoData {
  global: GlobalSeoSettings;
  pages: Record<string, PageSeoConfig>;
  categories: Record<string, CategorySeoConfig>;
  products: Record<string, ProductSeoConfig>;
  articles: Record<string, ArticleSeoConfig>;
  redirects: SeoRedirect[];
  robots: RobotsConfig;
  sitemap: SitemapConfig;
}

export interface CustomerAddress {
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export interface CustomerCartItem {
  productId: string;
  quantity: number;
  finish?: string;
  giftWrap?: boolean;
}

export interface CustomerPaymentPreference {
  method: 'upi' | 'card' | 'netbanking';
  upiId?: string;
  bankName?: string;
  cardLabel?: string;
  cardLast4?: string;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  googleId?: string;
  authProvider?: 'google' | 'email';
  createdAt: string;
  lastLogin?: string;
  defaultAddress?: CustomerAddress;
  savedAddresses?: CustomerAddress[];
  wishlist?: string[];
  cart?: CustomerCartItem[];
  recentlyViewed?: string[];
  savedPaymentPreference?: CustomerPaymentPreference;
  orderIds?: string[];
}

// --- Promotions & Campaign Management ---
export type BannerPlacement =
  | 'homepage_hero'
  | 'homepage_secondary'
  | 'category_page'
  | 'product_page'
  | 'collection_page'
  | 'special_offer'
  | 'promotional_section'
  | 'custom';

export type BannerStatus = 'active' | 'inactive' | 'draft' | 'scheduled';

export interface BannerStyleConfig {
  imagePosition?: 'center' | 'top' | 'bottom' | 'left' | 'right';
  textAlign?: 'left' | 'center' | 'right';
  contentVerticalAlign?: 'top' | 'center' | 'bottom';
  ctaPosition?: 'below' | 'inline_right' | 'bottom_right';
  textColor?: string;
  headingSize?: 'sm' | 'md' | 'lg' | 'xl';
  overlayColor?: string;
  overlayOpacity?: number; // 0 to 90
  bannerHeight?: 'compact' | 'medium' | 'tall' | 'hero';
  bannerWidth?: 'contained' | 'full';
  borderRadius?: 'none' | 'lg' | '2xl' | 'full';
  ctaBgColor?: string;
  ctaTextColor?: string;
  badgeText?: string;
  discountLabel?: string;
}

export interface BannerVersionSnapshot {
  versionId: string;
  savedAt: string;
  status: BannerStatus;
  title: string;
  subtitle?: string;
  description?: string;
  desktopImage?: string;
  mobileImage?: string;
  ctaText?: string;
  ctaUrl?: string;
  placement: BannerPlacement;
  styleConfig?: BannerStyleConfig;
}

export interface PromoBanner {
  id: string;
  internalName?: string;
  title: string;
  subtitle?: string;
  description?: string;
  desktopImage?: string;
  mobileImage?: string;
  altText?: string;
  ctaText?: string;
  ctaUrl?: string;
  placement: BannerPlacement;
  targetCategory?: string;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
  status?: BannerStatus;
  priority: number;
  campaignTag?: string;
  abGroupId?: string;
  abVariantLabel?: 'A' | 'B' | string;
  abTrafficSplit?: number;
  styleConfig?: BannerStyleConfig;
  versionHistory?: BannerVersionSnapshot[];
  createdAt?: string;
  updatedAt?: string;
}

export type PopupCampaignType =
  | 'welcome'
  | 'exit_intent'
  | 'cart_abandonment'
  | 'inactivity'
  | 'returning_visitor'
  | 'festive'
  | 'free_shipping'
  | 'limited_time';

export type PopupFrequencyMode = 'once_per_session' | 'daily' | 'weekly' | 'custom';

export interface PopupTargetingRules {
  visitorType?: 'all' | 'new' | 'returning';
  firstTimeVisitOnly?: boolean;
  minTimeOnSiteSeconds?: number;
  minScrollPercent?: number;
  exitIntent?: boolean;
  minPagesVisited?: number;
  targetCategory?: string;
  targetProductId?: string;
  requireAddToCart?: boolean;
  requireCartAbandonment?: boolean;
  returningCustomerOnly?: boolean;
}

export interface PromoPopup {
  id: string;
  name: string;
  campaignType: PopupCampaignType;
  heading: string;
  description?: string;
  offerBadge?: string;
  couponCode?: string;
  imageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
  priority: number;
  targetingLogic: 'AND' | 'OR';
  targetingRules: PopupTargetingRules;
  frequencyMode: PopupFrequencyMode;
  maxImpressionsPerVisitor: number;
  minIntervalHours: number;
  respectConsent: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PromoCampaignPerformance {
  campaignId: string;
  campaignKind: 'banner' | 'popup';
  name: string;
  campaignType: string;
  status: 'active' | 'scheduled' | 'disabled' | 'expired';
  impressions: number;
  uniqueVisitors: number;
  clicks: number;
  ctr: number;
  conversions: number;
  conversionRate: number;
  revenue: number;
}

// --- Website Analytics & Performance ---
export type AnalyticsDateRange = 'today' | '7d' | '30d' | '90d' | 'custom';

export interface AnalyticsKpiMetric {
  value: number;
  previousValue: number;
  changePct: number | null;
}

export interface AnalyticsInsight {
  id: string;
  severity: 'info' | 'opportunity' | 'warning';
  category: 'product' | 'acquisition' | 'funnel' | 'campaign' | 'technical';
  title: string;
  description: string;
  actionLabel?: string;
}

export interface Ga4IntegrationStatus {
  oauthConfigured: boolean;
  isConnected: boolean;
  googleEmail?: string | null;
  propertyId?: string | null;
  propertyName?: string | null;
  lastSyncedAt?: string | null;
  lastError?: string | null;
}

export interface PageSpeedReport {
  url: string;
  strategy: 'mobile' | 'desktop';
  fetchedAt: string;
  performanceScore: number | null;
  lcpMs: number | null;
  inpMs: number | null;
  clsScore: number | null;
  fcpMs: number | null;
  ttfbMs: number | null;
  opportunities: Array<{ id: string; title: string; displayValue?: string; score: number | null }>;
  error?: string;
}

// --- Dynamic Festive Theme Management System ---
export type FestivePresetLevel = 'minimal' | 'balanced' | 'festive';

export type FestiveParticleType =
  | 'none'
  | 'snowfall'
  | 'golden_sparkles'
  | 'petals_yellow'
  | 'petals_marigold'
  | 'gulal_edges'
  | 'confetti_gold'
  | 'embers'
  | 'stars'
  | 'coins';

export type FestiveElementKind =
  | 'diya'
  | 'fairy_lights'
  | 'toran'
  | 'rangoli'
  | 'bonfire'
  | 'wheat_dhol'
  | 'kites'
  | 'tricolour_ribbon'
  | 'chakra'
  | 'veena_floral'
  | 'trishul_bell'
  | 'kalash'
  | 'lotus_saffron'
  | 'crescent_lantern'
  | 'rakhi_thread'
  | 'peacock_flute'
  | 'modak_lotus'
  | 'dandiya_pots'
  | 'bow_arrow'
  | 'chalni_moon'
  | 'sun_basket'
  | 'santa_hat_bell'
  | 'pine_holly'
  | 'sparkle_crest'
  | 'custom_image';

export interface FestivePlacementSettings {
  header: boolean;
  navbar: boolean;
  hero: boolean;
  banners: boolean;
  productImages: boolean;
  productListings: boolean;
  productDetails: boolean;
  sectionCorners: boolean;
  footer: boolean;
  backgroundOverlay: boolean;
}

export interface FestiveElementConfig {
  id: string;
  label: string;
  kind: FestiveElementKind;
  enabled: boolean;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-strip' | 'center';
  customImageUrl?: string;
}

export interface FestiveThemeConfig {
  tagline: string;
  accentColor: string;
  secondaryColor: string;
  preset: FestivePresetLevel;
  animationsEnabled: boolean;
  particleType: FestiveParticleType;
  particleDensity: number; // 1 to 100
  animationSpeed: number; // 0.5 to 2.0
  decorationSize: number; // 0.6 to 1.5
  opacity: number; // 0.2 to 1.0
  intensity: number; // 1 to 100
  mobileReducedMotion: boolean;
  mobileParticleScale: number; // 0.2 to 1.0
  mobileHideCorners: boolean;
  elements: FestiveElementConfig[];
  placements: FestivePlacementSettings;
  customLogoUrl?: string;
  customBannerUrl?: string;
}

export interface FestiveThemeRecord {
  id: string;
  name: string;
  slug: string;
  isCustom: boolean;
  isActive: boolean;
  manualOverride: boolean;
  status: 'active' | 'scheduled' | 'inactive' | 'draft';
  priority: number;
  recurrenceType: 'fixed' | 'lunar' | 'none';
  startDate?: string | null;
  endDate?: string | null;
  config: FestiveThemeConfig;
  draftConfig?: FestiveThemeConfig | null;
  previousConfig?: FestiveThemeConfig | null;
  publishedAt?: string | null;
  updatedAt?: string;
}



