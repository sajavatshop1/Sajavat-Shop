import React, { useState, useEffect, Suspense, lazy } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import { Product, JournalArticle, Order, SiteSettings, Review } from './types';
import { INITIAL_JOURNAL_ARTICLES } from './data/mockData';
import { CATALOGUE_PRODUCTS } from './data/catalogue';
import { DEFAULT_PRODUCTS_SEO } from './data/seoDefaults';

// Components
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { SearchModal } from './components/SearchModal';
import { OrderLookupModal } from './components/OrderLookupModal';
import { Toast } from './components/Toast';
import { SeoHead } from './components/SeoHead';
import { PromotionsProvider, PromoBannerSlot } from './components/PromotionsEngine';
import { FestiveProvider, FestivePlacementLayer } from './components/festive/FestiveOverlayEngine';
import { trackAnalyticsEvent } from './utils/analytics';

// Eagerly loaded Homepage for fastest LCP; secondary/admin routes code-split via React.lazy
import { HomePage } from './pages/HomePage';
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage })));
const JournalPage = lazy(() => import('./pages/JournalPage').then((m) => ({ default: m.JournalPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const CareGuidePage = lazy(() => import('./pages/CareGuidePage').then((m) => ({ default: m.CareGuidePage })));
const ShippingDeliveryPage = lazy(() => import('./pages/ShippingDeliveryPage').then((m) => ({ default: m.ShippingDeliveryPage })));
const TransitBreakagePage = lazy(() => import('./pages/TransitBreakagePage').then((m) => ({ default: m.TransitBreakagePage })));
const FaqsPage = lazy(() => import('./pages/FaqsPage').then((m) => ({ default: m.FaqsPage })));
const CmsPage = lazy(() => import('./pages/CmsPage').then((m) => ({ default: m.CmsPage })));
const StoreMapPage = lazy(() => import('./pages/StoreMapPage').then((m) => ({ default: m.StoreMapPage })));
const PolicyPage = lazy(() => import('./pages/PolicyPage').then((m) => ({ default: m.PolicyPage })));



function getStoredProducts(): Product[] {
  try {
    const saved = localStorage.getItem('sajavat_local_products');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    // ignore
  }
  return CATALOGUE_PRODUCTS;
}

function getFallbackProductSlug(product: Product): string {
  return product.name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function AppContent() {
  const { syncCartProducts } = useCart();
  const [products, setProducts] = useState<Product[]>(getStoredProducts);
  const [journalArticles, setJournalArticles] = useState<JournalArticle[]>([]);
  const [productSlugs, setProductSlugs] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(DEFAULT_PRODUCTS_SEO)
        .filter(([, config]) => Boolean(config.slug))
        .map(([productId, config]) => [productId, config.slug])
    )
  );
  const [currentView, setCurrentView] = useState<string>(() => {
    if (typeof window === 'undefined') return 'home';
    const h = (window.location.hash || '').toLowerCase();
    const p = (window.location.pathname || '').toLowerCase();
    if (
      h === '#admin' ||
      h === '#cms' ||
      h === '#/admin' ||
      h === '#/cms' ||
      h === '#login' ||
      h === '#/login' ||
      h === '#portal' ||
      h === '#/portal' ||
      p === '/admin' ||
      p === '/cms' ||
      p === '/login'
    ) {
      return 'cms';
    }
    return 'home';
  });
  const [contactTab, setContactTab] = useState<'form' | 'care' | 'shipping' | 'returns' | 'faqs'>('form');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(() => getStoredProducts()[0] || CATALOGUE_PRODUCTS[0]);
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | undefined>(undefined);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [activeProductReviews, setActiveProductReviews] = useState<Review[]>([]);
  const [seoVersion, setSeoVersion] = useState(0);
  const [liveCategorySeo, setLiveCategorySeo] = useState<Record<string, { h1Override?: string; seoContentIntro?: string }>>({});
  const [siteSettings, setSiteSettings] = useState<SiteSettings | undefined>(() => {
    try {
      const saved = localStorage.getItem('sajavat_site_settings');
      if (saved) return JSON.parse(saved);
    } catch {}
    return undefined;
  });

  // Fetch site settings
  const refreshSettings = () => {
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && ct.includes('application/json')) return res.json();
        throw new Error('Not JSON or unavailable');
      })
      .then((data) => {
        if (data.settings) {
          setSiteSettings(data.settings);
          localStorage.setItem('sajavat_site_settings', JSON.stringify(data.settings));
        }
      })
      .catch((err) => {
        console.warn('Using client default site settings:', err);
      });
  };

  const refreshJournal = () => {
    fetch('/api/journal', { cache: 'no-store' })
      .then((res) => {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && ct.includes('application/json')) return res.json();
        throw new Error('Not JSON or unavailable');
      })
      .then((data) => {
        const articleList = Array.isArray(data) ? data : data?.articles;
        if (Array.isArray(articleList)) {
          setJournalArticles(articleList);
          setSelectedArticle((prev) =>
            prev ? articleList.find((a: JournalArticle) => a.id === prev.id) || articleList[0] : articleList[0]
          );
        }
      })
      .catch((err) => {
        console.warn('Using client-side journal fallback:', err);
      });
  };

  const refreshSeo = () => {
    setSeoVersion((v) => v + 1);
    fetch('/api/seo', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('SEO configuration unavailable'))))
      .then((data) => {
        if (data?.seo?.categories && typeof data.seo.categories === 'object') {
          setLiveCategorySeo(data.seo.categories);
        }
        if (!data?.seo?.products || typeof data.seo.products !== 'object') return;
        setProductSlugs((current) => {
          const next = { ...current };
          Object.entries(data.seo.products as Record<string, { slug?: unknown }>).forEach(([productId, config]) => {
            if (typeof config.slug === 'string' && config.slug.trim()) {
              next[productId] = config.slug.trim();
            }
          });
          return next;
        });
      })
      .catch(() => {
        // Static SEO defaults remain available when the API is not running.
      });
  };

  // Fetch live products & journal articles from Express backend
  const refreshProducts = () => {
    refreshSettings();
    refreshJournal();
    refreshSeo();
    fetch('/api/products', { cache: 'no-store' })
      .then((res) => {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && ct.includes('application/json')) return res.json();
        throw new Error('Not JSON or unavailable');
      })
      .then((data) => {
        const productList = Array.isArray(data) ? data : data?.products;
        if (Array.isArray(productList)) {
          setProducts(productList);
          localStorage.setItem('sajavat_local_products', JSON.stringify(productList));

          const pathname = window.location.pathname || '';
          const prodPrefix = pathname.startsWith('/products/')
            ? '/products/'
            : pathname.startsWith('/product/')
              ? '/product/'
              : null;
          if (prodPrefix) {
            const slugOrId = decodeURIComponent(pathname.slice(prodPrefix.length).split('?')[0]).toLowerCase();
            const matched = productList.find(
              (p: Product) =>
                p.id.toLowerCase() === slugOrId ||
                p.sku.toLowerCase() === slugOrId ||
                p.slug?.toLowerCase() === slugOrId ||
                p.seo?.slug?.toLowerCase() === slugOrId ||
                productSlugs[p.id]?.toLowerCase() === slugOrId ||
                getFallbackProductSlug(p) === slugOrId
            );
            if (matched) {
              setSelectedProduct(matched);
              setCurrentView('product-detail');
              return;
            }
          }

          setSelectedProduct((prev) =>
            prev ? productList.find((p: Product) => p.id === prev.id) || productList[0] : productList[0]
          );
        }
      })
      .catch((err) => {
        console.warn('Using client-side products catalogue fallback:', err);
        const stored = getStoredProducts();
        setProducts(stored);
        setSelectedProduct((prev) =>
          prev ? stored.find((p: Product) => p.id === prev.id) || stored[0] : stored[0]
        );
      });
  };

  // ─── Effect 1: Fetch all data ONCE on mount ─────────────────────────────────
  // IMPORTANT: Empty dependency array [] so this never re-triggers due to state updates.
  useEffect(() => {
    refreshProducts();
    refreshSettings();

    fetch('/api/seo')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('SEO configuration unavailable'))))
      .then((data) => {
        if (!data?.seo?.products || typeof data.seo.products !== 'object') return;
        setProductSlugs((current) => {
          const next = { ...current };
          Object.entries(data.seo.products as Record<string, { slug?: unknown }>).forEach(([productId, config]) => {
            if (typeof config.slug === 'string' && config.slug.trim()) {
              next[productId] = config.slug.trim();
            }
          });
          return next;
        });
      })
      .catch(() => {
        // Static SEO defaults remain available when the API is not running.
      });

    refreshJournal();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // <-- [] = run once on mount only

  // Keep cart item prices, stock, and metadata synced with the latest live catalogue
  useEffect(() => {
    syncCartProducts(products);
  }, [products, syncCartProducts]);

  // ─── Effect 2: Hash-based routing + keyboard shortcut ────────────────────────
  // Re-registers when products/journalArticles load so deep-linked URLs resolve.
  useEffect(() => {
    // Hash and URL based semantic routing
    const checkHashAndRoute = () => {
      const rawHash = window.location.hash || '';
      const h = rawHash.toLowerCase();
      const p = (window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/');
      const searchParams = new URLSearchParams(window.location.search);
      const findProduct = (routeValue: string) => {
        const identifier = decodeURIComponent(routeValue).toLowerCase();
        return products.find(
          (product) =>
            product.id.toLowerCase() === identifier ||
            product.sku.toLowerCase() === identifier ||
            product.slug?.toLowerCase() === identifier ||
            product.seo?.slug?.toLowerCase() === identifier ||
            productSlugs[product.id]?.toLowerCase() === identifier ||
            getFallbackProductSlug(product) === identifier
        );
      };

      // Separate / hidden login for backend admin & CMS portal
      if (
        h === '#admin' ||
        h === '#cms' ||
        h === '#/admin' ||
        h === '#/cms' ||
        h === '#login' ||
        h === '#/login' ||
        h === '#portal' ||
        h === '#/portal' ||
        p === '/admin' ||
        p === '/cms' ||
        p === '/login'
      ) {
        setCurrentView('cms');
        return;
      }

      // ── Pathname-based routing (SEO-friendly, crawlable) ──
      if (p.startsWith('/products/') || p.startsWith('/product/')) {
        const slugOrId = p.replace(/^\/products?\//, '').split('?')[0];
        const match = findProduct(slugOrId);
        if (match) {
          setSelectedProduct(match);
          setCurrentView('product-detail');
          return;
        }
        // Fallback: fetch directly from backend in case product was just created
        fetch(`/api/products/${encodeURIComponent(slugOrId)}`, { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d?.product) {
              setSelectedProduct(d.product);
              setCurrentView('product-detail');
            }
          })
          .catch(() => {});
      }

      if (p.startsWith('/journal/')) {
        const slug = p.replace('/journal/', '').split('?')[0];
        const match = journalArticles.find(
          (a) => a.slug.toLowerCase() === slug.toLowerCase() || a.id.toLowerCase() === slug.toLowerCase()
        );
        setSelectedArticle(match);
        setCurrentView('journal');
        return;
      }

      if (p === '/journal') {
        setSelectedArticle(undefined);
        setCurrentView('journal');
        return;
      }

      if (p === '/shop') {
        const cat = searchParams.get('category');
        setSelectedCategory(cat || 'all');
        setCurrentView('shop');
        return;
      }

      if (p === '/about' || p === '/our-story') {
        setCurrentView('about');
        return;
      }

      if (p === '/contact') {
        const tab = searchParams.get('tab');
        if (tab === 'care') {
          setCurrentView('care-guide');
        } else if (tab === 'shipping') {
          setCurrentView('shipping-delivery');
        } else if (tab === 'returns') {
          setCurrentView('transit-breakage');
        } else if (tab === 'faqs') {
          setCurrentView('faqs');
        } else {
          setCurrentView('contact');
        }
        return;
      }

      if (p === '/care-guide') {
        setCurrentView('care-guide');
        return;
      }

      if (p === '/shipping-delivery') {
        setCurrentView('shipping-delivery');
        return;
      }

      if (p === '/transit-breakage') {
        setCurrentView('transit-breakage');
        return;
      }

      if (p === '/store-map') {
        setCurrentView('store-map');
        return;
      }

      if (p === '/shipping-policy') {
        setCurrentView('shipping-policy');
        return;
      }

      if (p === '/return-policy' || p === '/returns-policy') {
        setCurrentView('return-policy');
        return;
      }

      if (p === '/privacy-policy') {
        setCurrentView('privacy-policy');
        return;
      }

      if (p === '/terms-and-conditions' || p === '/terms') {
        setCurrentView('terms-and-conditions');
        return;
      }

      if (p === '/faqs') {
        setCurrentView('faqs');
        return;
      }

      if (p === '/checkout') {
        setCurrentView('checkout');
        return;
      }

      if (p === '/' || p === '') {
        setCurrentView('home');
        return;
      }

      // ── Hash-based routing (legacy / SPA fallback) ──
      if (h.startsWith('#/products/') || h.startsWith('#/product/')) {
        const slugOrId = rawHash.replace(/^#\/(products|product)\//, '').split('?')[0];
        const match = findProduct(slugOrId);
        if (match) {
          setSelectedProduct(match);
          setCurrentView('product-detail');
          return;
        }
      }

      if (h.startsWith('#/journal/')) {
        const slug = rawHash.replace(/^#\/journal\//, '').split('?')[0];
        const match = journalArticles.find(
          (a) => a.slug.toLowerCase() === slug.toLowerCase() || a.id.toLowerCase() === slug.toLowerCase()
        );
        if (match) {
          setSelectedArticle(match);
          setCurrentView('journal');
          return;
        } else {
          setSelectedArticle(undefined);
          setCurrentView('journal');
          return;
        }
      }

      if (h === '#/journal' || h === '#journal') {
        setSelectedArticle(undefined);
        setCurrentView('journal');
        return;
      }

      if (h.startsWith('#/shop')) {
        const urlParams = new URLSearchParams(rawHash.split('?')[1] || '');
        const cat = urlParams.get('category');
        if (cat) {
          setSelectedCategory(cat);
        }
        setCurrentView('shop');
        return;
      }

      if (h === '#/about' || h === '#about') {
        setCurrentView('about');
        return;
      }

      if (h === '#/contact' || h === '#contact') {
        setContactTab('form');
        setCurrentView('contact');
        return;
      }

      if (h === '#/care-guide' || h === '#care-guide') {
        setContactTab('care');
        setCurrentView('contact');
        return;
      }
    };

    // Discreet shortcut for store administrators: Ctrl+Shift+A or Cmd+Shift+A
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        window.location.hash = '#admin';
        setCurrentView('cms');
      }
    };

    checkHashAndRoute();
    window.addEventListener('hashchange', checkHashAndRoute);
    window.addEventListener('popstate', checkHashAndRoute);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('hashchange', checkHashAndRoute);
      window.removeEventListener('popstate', checkHashAndRoute);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [products, journalArticles, productSlugs]);

  // Keep backend admin / CMS portal locked to light theme regardless of storefront theme
  useEffect(() => {
    if (currentView === 'cms' || currentView === 'admin') {
      document.documentElement.setAttribute('data-theme', 'light');
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) {
        meta.setAttribute('content', 'light');
      }
    }
  }, [currentView]);


  // View navigation helper that ensures top scroll and seamless routing
  const navigateToView = (view: string) => {
    if (view === 'cms' || view === 'admin') {
      setCurrentView('cms');
      window.location.hash = '#admin';
    } else {
      if (
        window.location.hash === '#cms' ||
        window.location.hash === '#admin' ||
        window.location.hash === '#/admin' ||
        window.location.hash === '#/cms' ||
        window.location.hash === '#login' ||
        window.location.hash === '#/login'
      ) {
        history.replaceState(null, '', window.location.pathname);
      }
      if (currentView === 'cms') {
        refreshProducts();
      }

      if (view === 'contact' || view === 'customer-care') {
        setCurrentView('contact');
        history.pushState(null, '', '/contact');
      } else if (view === 'care-guide') {
        setCurrentView('care-guide');
        history.pushState(null, '', '/care-guide');
      } else if (view === 'shipping-delivery') {
        setCurrentView('shipping-delivery');
        history.pushState(null, '', '/shipping-delivery');
      } else if (view === 'transit-breakage') {
        setCurrentView('transit-breakage');
        history.pushState(null, '', '/transit-breakage');
      } else if (view === 'shipping-guide' || view === 'shipping-policy') {
        setCurrentView('shipping-policy');
        history.pushState(null, '', '/shipping-policy');
      } else if (view === 'returns-policy' || view === 'returns' || view === 'return-policy') {
        setCurrentView('return-policy');
        history.pushState(null, '', '/return-policy');
      } else if (view === 'privacy-policy') {
        setCurrentView('privacy-policy');
        history.pushState(null, '', '/privacy-policy');
      } else if (view === 'terms-and-conditions') {
        setCurrentView('terms-and-conditions');
        history.pushState(null, '', '/terms-and-conditions');
      } else if (view === 'faqs') {
        setCurrentView('faqs');
        history.pushState(null, '', '/faqs');
      } else if (view === 'checkout') {
        setCurrentView('checkout');
        history.pushState(null, '', '/checkout');
      } else if (view === 'our-story') {
        setCurrentView('about');
        history.pushState(null, '', '/about');
      } else if (view === 'about') {
        setCurrentView('about');
        history.pushState(null, '', '/about');
      } else if (view === 'shop') {
        setCurrentView('shop');
        history.pushState(null, '', '/shop');
      } else if (view === 'journal') {
        setSelectedArticle(undefined);
        setCurrentView('journal');
        history.pushState(null, '', '/journal');
      } else if (view === 'store-map') {
        setCurrentView('store-map');
        history.pushState(null, '', '/store-map');
      } else if (view === 'home') {
        setCurrentView('home');
        history.pushState(null, '', '/');
      } else {
        setCurrentView(view);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product-detail');
    const productSlug = productSlugs[product.id] || getFallbackProductSlug(product) || product.id;
    history.pushState(null, '', `/products/${productSlug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArticle = (article: JournalArticle | undefined) => {
    setSelectedArticle(article);
    setCurrentView('journal');
    if (article) {
      history.pushState(null, '', `/journal/${article.slug}`);
    } else {
      history.pushState(null, '', '/journal');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    setCurrentView('shop');
    if (category && category !== 'all') {
      history.pushState(null, '', `/shop?category=${category}`);
    } else {
      history.pushState(null, '', '/shop');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderSuccess = (order: Order) => {
    setConfirmedOrder(order);
    navigateToView('order-confirmation');
  };

  const handleViewOrderDetails = (order: Order) => {
    setConfirmedOrder(order);
    navigateToView('order-confirmation');
  };

  // Scroll progress bar fallback for browsers without CSS animation-timeline: scroll()
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      currentView === 'cms' ||
      currentView === 'admin' ||
      CSS.supports('animation-timeline', 'scroll()') ||
      !window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      return;
    }
    const updateProgress = () => {
      const el = document.getElementById('scroll-progress');
      if (!el) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => window.removeEventListener('scroll', updateProgress);
  }, [currentView]);

  // Track page views & engagement duration asynchronously
  useEffect(() => {
    if (currentView === 'cms' || currentView === 'admin') return;
    const startMs = Date.now();
    const path = window.location.pathname || '/';
    trackAnalyticsEvent({
      eventName: 'page_view',
      pagePath: path,
      pageTitle: document.title,
      productId: currentView === 'product-detail' ? selectedProduct?.id : undefined,
      productName: currentView === 'product-detail' ? selectedProduct?.name : undefined,
      category: currentView === 'shop' ? selectedCategory : selectedProduct?.category
    });
    return () => {
      const elapsed = Date.now() - startMs;
      if (elapsed > 1500) {
        trackAnalyticsEvent({
          eventName: 'engagement',
          pagePath: path,
          engagementMs: elapsed
        });
      }
    };
  }, [currentView, selectedCategory, selectedProduct?.id]);

  // Dedicated Full-Page CMS Portal View
  if (currentView === 'cms' || currentView === 'admin') {
    return (
      <div className="min-h-screen bg-[#FAF8F5]" data-cms-portal="true">
        <SeoHead currentView={currentView} siteSettings={siteSettings} />
        <CmsPage
          setCurrentView={navigateToView}
          onSelectProduct={handleSelectProduct}
          onProductsUpdated={refreshProducts}
        />
        <Toast />
      </div>
    );
  }

  const handlePromoUrlNavigation = (url: string) => {
    if (!url) return;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (url.startsWith('/shop')) {
      navigateToView('shop');
    } else if (url.startsWith('/journal')) {
      navigateToView('journal');
    } else if (url.startsWith('/checkout')) {
      navigateToView('checkout');
    } else if (url.startsWith('/about')) {
      navigateToView('about');
    } else if (url.startsWith('/contact')) {
      navigateToView('contact');
    } else {
      navigateToView('home');
    }
  };

  return (
    <FestiveProvider currentView={currentView}>
    <PromotionsProvider
      currentView={currentView}
      selectedCategory={selectedCategory}
      selectedProductId={selectedProduct?.id}
      onNavigateUrl={handlePromoUrlNavigation}
    >
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#1F1D1B]" data-storefront="true">
      <FestivePlacementLayer placement="backgroundOverlay" />
      {/* Scroll Progress Indicator */}
      <div id="scroll-progress" aria-hidden="true" />
      {/* Real-Time Dynamic SEO Head (Title, Meta Description, Canonical, OG, Twitter, Schema) */}
      <SeoHead
        currentView={currentView}
        selectedProduct={selectedProduct}
        selectedArticle={selectedArticle}
        selectedCategory={selectedCategory}
        siteSettings={siteSettings}
        productReviews={activeProductReviews}
        seoVersion={seoVersion}
      />

      {/* Global Navigation Header */}
      <Header
        currentView={currentView}
        setCurrentView={navigateToView}
        onSelectCategory={handleSelectCategory}
        siteSettings={siteSettings}
      />


      {/* Main Page View Switching */}
      <main className="flex-grow">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF7F2] text-[#6E1B2A] text-xs uppercase tracking-[0.2em]">
              Loading Sajavat…
            </div>
          }
        >
        {currentView === 'home' && (
          <>
            <PromoBannerSlot placement="homepage_hero" onNavigateUrl={handlePromoUrlNavigation} className="max-w-7xl mx-auto px-4 sm:px-6 mt-4" />
            <HomePage
              products={products}
              journalArticles={journalArticles}
              setCurrentView={navigateToView}
              onSelectProduct={handleSelectProduct}
              onSelectArticle={handleSelectArticle}
              onSelectCategory={handleSelectCategory}
              siteSettings={siteSettings}
            />
            <PromoBannerSlot placement="homepage_secondary" onNavigateUrl={handlePromoUrlNavigation} className="max-w-7xl mx-auto px-4 sm:px-6 my-8" />
            <PromoBannerSlot placement="promotional_section" onNavigateUrl={handlePromoUrlNavigation} className="max-w-7xl mx-auto px-4 sm:px-6 mb-8" />
          </>
        )}

        {currentView === 'shop' && (
          <>
            <PromoBannerSlot placement="category_page" category={selectedCategory} onNavigateUrl={handlePromoUrlNavigation} className="max-w-7xl mx-auto px-4 sm:px-6 mt-4" />
            <ShopPage
              products={products}
              selectedCategory={selectedCategory}
              setSelectedCategory={handleSelectCategory}
              onSelectProduct={handleSelectProduct}
              setCurrentView={navigateToView}
              categorySeo={liveCategorySeo}
            />
          </>
        )}

        {currentView === 'product-detail' && selectedProduct && (
          <>
            <PromoBannerSlot placement="product_page" category={selectedProduct.category} onNavigateUrl={handlePromoUrlNavigation} className="max-w-7xl mx-auto px-4 sm:px-6 mt-4" />
            <ProductDetailPage
              product={selectedProduct}
              allProducts={products}
              onSelectProduct={handleSelectProduct}
              setCurrentView={navigateToView}
              journalArticles={journalArticles}
              onSelectArticle={handleSelectArticle}
              onReviewsLoaded={setActiveProductReviews}
              orderingEnabled={siteSettings?.orderingEnabled !== false}
            />
          </>
        )}

        {currentView === 'checkout' && (
          <CheckoutPage
            allProducts={products}
            onOrderSuccess={handleOrderSuccess}
            setCurrentView={navigateToView}
            orderingEnabled={siteSettings?.orderingEnabled !== false}
            orderingPausedMessage={siteSettings?.orderingPausedMessage}
          />
        )}

        {currentView === 'order-confirmation' && (
          confirmedOrder ? (
            <OrderConfirmationPage
              order={confirmedOrder}
              setCurrentView={navigateToView}
              onSelectCategory={handleSelectCategory}
            />
          ) : (
            <ShopPage
              products={products}
              selectedCategory={selectedCategory}
              setSelectedCategory={handleSelectCategory}
              onSelectProduct={handleSelectProduct}
              setCurrentView={navigateToView}
            />
          )
        )}

        {currentView === 'journal' && (
          <JournalPage
            articles={journalArticles}
            selectedArticle={selectedArticle}
            onSelectArticle={handleSelectArticle}
            products={products}
            onSelectProduct={handleSelectProduct}
            setCurrentView={navigateToView}
          />
        )}

        {currentView === 'about' && (
          <AboutPage
            setCurrentView={navigateToView}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {(currentView === 'contact' || currentView === 'customer-care') && (
          <ContactPage
            setCurrentView={navigateToView}
            onSelectCategory={handleSelectCategory}
            siteSettings={siteSettings}
          />
        )}

        {currentView === 'care-guide' && (
          <CareGuidePage setCurrentView={navigateToView} />
        )}

        {currentView === 'shipping-delivery' && (
          <ShippingDeliveryPage setCurrentView={navigateToView} />
        )}

        {currentView === 'transit-breakage' && (
          <TransitBreakagePage setCurrentView={navigateToView} />
        )}

        {currentView === 'faqs' && (
          <FaqsPage setCurrentView={navigateToView} />
        )}

        {currentView === 'store-map' && (
          <StoreMapPage setCurrentView={navigateToView} />
        )}

        {(currentView === 'shipping-policy' ||
          currentView === 'return-policy' ||
          currentView === 'privacy-policy' ||
          currentView === 'terms-and-conditions') && (
          <PolicyPage
            type={currentView}
            setCurrentView={navigateToView}
            onSelectCategory={handleSelectCategory}
            freeShippingThreshold={siteSettings?.freeShippingThreshold || 2999}
          />
        )}

        {currentView === 'not-found' && (
          <div className="max-w-3xl mx-auto px-4 py-20 text-center">
            <h1 className="font-serif text-4xl text-[#0D0D0D] mb-4">Page Not Found</h1>
            <p className="text-sm text-[#525252] mb-8">
              The page you are looking for may have moved or no longer exists. Explore our curated home décor and festive decoration collections below.
            </p>
            <div className="flex justify-center gap-4">
              <button
                type="button"
                onClick={() => navigateToView('home')}
                className="px-6 py-3 bg-[#800020] text-white text-xs uppercase tracking-wider font-semibold"
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => handleSelectCategory('all')}
                className="px-6 py-3 border border-[#0D0D0D] text-[#0D0D0D] text-xs uppercase tracking-wider font-semibold"
              >
                Browse Shop
              </button>
            </div>
          </div>
        )}
        </Suspense>
      </main>

      {/* Global Wine Burgundy Footer */}
      <Footer
        setCurrentView={navigateToView}
        onSelectCategory={handleSelectCategory}
      />

      {/* Global Drawers & Modals */}
      <CartDrawer
        setCurrentView={navigateToView}
        orderingEnabled={siteSettings?.orderingEnabled !== false}
        orderingPausedMessage={siteSettings?.orderingPausedMessage}
      />
      <WishlistDrawer products={products} onSelectProduct={handleSelectProduct} />
      <SearchModal
        products={products}
        journalArticles={journalArticles}
        onSelectProduct={handleSelectProduct}
        onSelectArticle={handleSelectArticle}
      />
      <OrderLookupModal onViewOrderDetails={handleViewOrderDetails} />
      <Toast />
    </div>
    </PromotionsProvider>
    </FestiveProvider>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}
