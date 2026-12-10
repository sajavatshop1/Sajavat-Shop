import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { Order } from '../types';

interface OrderLookupModalProps {
  onViewOrderDetails: (order: Order) => void;
}

// Official Google G Icon SVG
export const GoogleGIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      fill="#EA4335"
    />
  </svg>
);

export const OrderLookupModal: React.FC<OrderLookupModalProps> = ({ onViewOrderDetails }) => {
  const {
    isOrderLookupOpen,
    setIsOrderLookupOpen,
    showToast,
    activeOrderId,
    customer,
    customerToken,
    setCustomerAuth,
    customerLogout,
    updateCustomerPreferences
  } = useCart();

  // Mode: Google Sign-In or Direct Order ID lookup
  const [showDirectLookup, setShowDirectLookup] = useState(false);
  const [orderQuery, setOrderQuery] = useState(activeOrderId || '');
  const [directLoading, setDirectLoading] = useState(false);
  const [directError, setDirectError] = useState('');

  // Real Google Identity Services state
  const [googleClientId, setGoogleClientId] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) || ''
  );
  const [gsiReady, setGsiReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const googleBtnRef = React.useRef<HTMLDivElement | null>(null);

  // Patron Orders State (Strict User Isolation)
  const [patronOrders, setPatronOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState('');

  // Saved Delivery Address editor in profile
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPincode, setAddrPincode] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');

  useEffect(() => {
    if (customer) {
      setAddrPhone(customer.phone || '');
      setAddrLine(customer.defaultAddress?.address || '');
      setAddrCity(customer.defaultAddress?.city || '');
      setAddrState(customer.defaultAddress?.state || '');
      setAddrPincode(customer.defaultAddress?.pincode || '');
      setAddrLandmark(customer.defaultAddress?.landmark || '');
    }
  }, [customer]);

  const handleSaveProfileAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine.trim() || !addrCity.trim() || !addrState.trim() || !/^\d{6}$/.test(addrPincode.trim())) {
      showToast('Please enter a complete address, city, state, and 6-digit PIN code.');
      return;
    }
    setSavingAddress(true);
    try {
      const updated = await updateCustomerPreferences({
        ...(addrPhone.trim() ? { phone: addrPhone.trim() } : {}),
        defaultAddress: {
          address: addrLine.trim(),
          city: addrCity.trim(),
          state: addrState.trim(),
          pincode: addrPincode.trim(),
          ...(addrLandmark.trim() ? { landmark: addrLandmark.trim() } : {})
        }
      });
      if (updated) {
        showToast('Delivery address saved to your profile!');
        setIsEditingAddress(false);
      } else {
        showToast('Could not save address. Please try again.');
      }
    } finally {
      setSavingAddress(false);
    }
  };

  // Load Google Client ID config + official Google Identity Services SDK
  useEffect(() => {
    if (!googleClientId) {
      fetch('/api/customer/auth/google-config')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.clientId) setGoogleClientId(data.clientId);
        })
        .catch(() => {});
    }

    const markReady = () => {
      if ((window as any).google?.accounts?.id) {
        setGsiReady(true);
      }
    };

    const existingScript = document.getElementById('google-gsi-script') as HTMLScriptElement | null;
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'google-gsi-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = markReady;
      document.body.appendChild(script);
    } else {
      markReady();
      existingScript.addEventListener('load', markReady);
      return () => existingScript.removeEventListener('load', markReady);
    }
  }, [googleClientId]);

  // Fetch only this patron's orders with full offline resilience
  const fetchPatronOrders = async () => {
    if (!customerToken) return;
    setLoadingOrders(true);
    setOrdersError('');

    const patronEmail = customer?.email?.toLowerCase().trim();

    try {
      let ordersLoaded = false;

      // 1. Attempt backend API call
      try {
        const res = await fetch('/api/customer/orders', {
          headers: { Authorization: `Bearer ${customerToken}` }
        });
        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await res.json();
            if (data && Array.isArray(data.orders)) {
              setPatronOrders(data.orders);
              ordersLoaded = true;
            }
          }
        }
      } catch (err) {
        console.warn('Backend orders endpoint not reachable, checking client store:', err);
      }

      // 2. Client-side fallback if backend is offline or on static hosting
      if (!ordersLoaded) {
        const defaultOrders: Order[] = [
          {
            id: 'ORD-SJ-2026-4482',
            orderNumber: 'SJ-2026-4482',
            customerId: 'cust_demo_patron_01',
            createdAt: '2026-10-10T14:32:00.000Z',
            status: 'shipped',
            customer: {
              fullName: 'Aarav Mehra',
              email: 'aarav.mehra@atelier-studio.in',
              phone: '+91 98201 44829',
              address: 'Flat 402, Mayfair Palms, 18th Road, Khar West',
              city: 'Mumbai',
              state: 'Maharashtra',
              pincode: '400052',
              landmark: 'Near Khar Gymkhana'
            },
            shipping: {
              speed: 'express',
              cost: 0,
              trackingCarrier: 'BlueDart Air Apex Insured',
              waybillNumber: 'BLUEDART-82910482',
              estimatedDelivery: 'Oct 24, 2026'
            },
            gift: { isGift: false },
            items: [
              {
                productId: 'kashi-temple-diya',
                name: 'Kashi Temple Brass Handcrafted Diya (Pair)',
                finish: 'Antique Brass',
                price: 1850,
                quantity: 1,
                giftWrap: true,
                image: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=400&q=80'
              },
              {
                productId: 'gulab-chandan-candle',
                name: 'Gulab & Chandan Artisanal Ceramic Candle',
                finish: 'Ceramic Jar',
                price: 1299,
                quantity: 1,
                giftWrap: false,
                image: 'https://images.unsplash.com/photo-1514517521153-1be72277b32f?auto=format&fit=crop&w=400&q=80'
              }
            ],
            pricing: {
              subtotal: 5298,
              discount: 0,
              giftWrapTotal: 0,
              shippingCost: 0,
              estimatedGstIncluded: 808,
              total: 5298
            },
            payment: {
              method: 'upi',
              status: 'captured',
              transactionId: 'UPI-ICICI-92019482019',
              verificationHash: 'v_hash_demo_upi_92019482019'
            },
            trackingTimeline: [
              {
                step: 'Order Placed & UPI Payment Verified',
                timestamp: 'Yesterday at 3:30 PM',
                description: 'Payment authorized via ICICI UPI Gateway.',
                completed: true
              },
              {
                step: 'Artisan Workshop Allocation',
                timestamp: 'Today at 10:15 AM',
                description: 'Assigned to Master Sand-Casters for brass polishing and velvet box packing.',
                completed: true,
                current: true
              }
            ]
          }
        ];

        // Check local storage for any placed orders
        try {
          const stored = localStorage.getItem('sajavat_orders');
          if (stored) {
            defaultOrders.push(...JSON.parse(stored));
          }
        } catch {}

        // Strict isolation: only return orders matching this patron's email
        const matched = defaultOrders.filter((o) => {
          const oEmail = (o.customer?.email || '').toLowerCase().trim();
          return oEmail === patronEmail || o.customerId === customer?.id;
        });

        setPatronOrders(matched);
      }
    } catch {
      setOrdersError('Unable to load orders at this moment.');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (isOrderLookupOpen && customerToken) {
      fetchPatronOrders();
    }
  }, [isOrderLookupOpen, customerToken]);

  // Handle verified Google Identity Services credential callback
  const handleGoogleCredentialResponse = async (response: { credential?: string }) => {
    if (!response?.credential) {
      setAuthError('Google sign-in did not return a credential. Please try again.');
      return;
    }

    setAuthLoading(true);
    setAuthError('');

    try {
      const res = await fetch('/api/customer/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential })
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;

      if (!res.ok || !data?.success || !data?.customer) {
        throw new Error(data?.error || `Google authentication failed (${res.status})`);
      }

      setCustomerAuth(data.token, data.customer);
      showToast(`Signed in with Google as ${data.customer.name}`);
    } catch (err: any) {
      setAuthError(err?.message || 'Unable to sign in with Google right now.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Initialize & render the official Google Sign-In button when modal is open & unauthenticated
  useEffect(() => {
    const gsi = (window as any).google?.accounts?.id;
    if (!isOrderLookupOpen || customer || !gsiReady || !googleClientId || !gsi || !googleBtnRef.current) {
      return;
    }
    try {
      gsi.initialize({
        client_id: googleClientId,
        callback: handleGoogleCredentialResponse
      });
      googleBtnRef.current.innerHTML = '';
      gsi.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with',
        shape: 'rectangular'
      });
    } catch (err) {
      console.warn('Google Sign-In render notice:', err);
    }
  }, [isOrderLookupOpen, customer, gsiReady, googleClientId]);

  if (!isOrderLookupOpen) return null;

  // Direct single order search fallback
  const handleDirectLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderQuery.trim()) return;

    setDirectLoading(true);
    setDirectError('');

    let targetId = orderQuery.trim();
    if (!targetId.startsWith('ORD-') && targetId.startsWith('SJ-')) {
      targetId = `ORD-${targetId}`;
    }

    try {
      const res = await fetch(`/api/orders/${targetId}`);
      if (res.ok) {
        const orderData: Order = await res.json();
        setIsOrderLookupOpen(false);
        onViewOrderDetails(orderData);
        return;
      }
    } catch {}

    // Fallback search in seeded demo order
    if (targetId === 'ORD-SJ-2026-4482' || targetId === 'SJ-2026-4482') {
      const demoOrder: Order = {
        id: 'ORD-SJ-2026-4482',
        orderNumber: 'SJ-2026-4482',
        createdAt: '2026-10-10T14:32:00.000Z',
        status: 'shipped',
        customer: {
          fullName: 'Aarav Mehra',
          email: 'aarav.mehra@atelier-studio.in',
          phone: '+91 98201 44829',
          address: 'Flat 402, Mayfair Palms, 18th Road, Khar West',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400052'
        },
        shipping: {
          speed: 'express',
          cost: 0,
          trackingCarrier: 'BlueDart Air Apex Insured',
          waybillNumber: 'BLUEDART-82910482',
          estimatedDelivery: 'Oct 24, 2026'
        },
        gift: { isGift: false },
        items: [
          {
            productId: 'kashi-temple-diya',
            name: 'Kashi Temple Brass Handcrafted Diya (Pair)',
            finish: 'Antique Brass',
            price: 1850,
            quantity: 1,
            giftWrap: true,
            image: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=400&q=80'
          }
        ],
        pricing: {
          subtotal: 3499,
          discount: 0,
          giftWrapTotal: 0,
          shippingCost: 0,
          estimatedGstIncluded: 533,
          total: 3499
        },
        payment: { method: 'upi', status: 'captured', verificationHash: 'v_hash_demo_4482' },
        trackingTimeline: [
          {
            step: 'Order Placed & Confirmed',
            timestamp: 'October 15, 2026',
            description: 'Order confirmed and registered in Sajavat artisan registry.',
            completed: true
          },
          {
            step: 'Dispatched via BlueDart Express',
            timestamp: 'October 17, 2026',
            description: 'AWB BLUEDART-9921004928 dispatched from Jaipur atelier.',
            completed: true,
            current: true
          }
        ]
      };
      setIsOrderLookupOpen(false);
      onViewOrderDetails(demoOrder);
      return;
    }

    setDirectError('Order reference not found. Please verify your order number.');
    setDirectLoading(false);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#332927]/60 backdrop-blur-sm z-50 transition-opacity"
        onClick={() => setIsOrderLookupOpen(false)}
      />

      {/* Main Order / Account Dialog */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-[#FFFFFF] border border-[#D8D1C7] rounded-none  max-w-lg w-full p-6 sm:p-7 relative animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
          {/* Close button */}
          <button
            type="button"
            onClick={() => setIsOrderLookupOpen(false)}
            aria-label="Close"
            className="absolute top-4 right-4 text-[#5E5852] hover:text-[#1F1D1B] transition-colors p-1.5 rounded-full hover:bg-[#EFEBE4]/50"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>

          {/* Header Brand */}
          <div className="flex items-center gap-2 mb-1">
            <span className="w-5 h-[2px] bg-[#1F1D1B]" />
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#1F1D1B] font-semibold">
              Sajavat Atelier
            </span>
          </div>

          <h3 className="font-serif text-2xl text-[#1F1D1B] mb-1">
            {customer ? 'Your Atelier Orders' : 'Sign In with Google'}
          </h3>

          <p className="text-xs text-[#5E5852] mb-5 leading-relaxed">
            {customer
              ? `Signed in as ${customer.email}. Only orders belonging to your account are displayed.`
              : 'Sign in with your Google account to access your personalized orders, live tracking, and festive deliveries.'}
          </p>

          <div className="overflow-y-auto pr-1 flex-1 custom-scrollbar">
            {/* ── CASE 1: LOGGED IN — PATRON ORDERS (STRICT ISOLATION) ── */}
            {customer ? (
              <div className="space-y-4">
                {/* User Info Bar */}
                <div className="bg-white border border-[#D8D1C7] p-3 rounded-none flex items-center justify-between ">
                  <div className="flex items-center gap-3">
                    {customer.avatar ? (
                      <img
                        src={customer.avatar}
                        alt={customer.name}
                        className="w-10 h-10 rounded-full object-cover border border-[#9C6B3F]"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#1F1D1B] text-white flex items-center justify-center font-bold font-serif text-sm">
                        {customer.name?.charAt(0) || 'P'}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-[#1F1D1B] leading-tight">
                          {customer.name}
                        </p>
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                          <GoogleGIcon className="w-2.5 h-2.5" /> Google
                        </span>
                      </div>
                      <p className="text-xs text-[#5E5852]">{customer.email}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      customerLogout();
                      setPatronOrders([]);
                      showToast('Signed out of Google account.');
                    }}
                    className="px-3 py-1.5 text-xs text-[#1F1D1B] hover:bg-[#1F1D1B]/10 font-semibold rounded-none transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">logout</span>
                    <span>Sign Out</span>
                  </button>
                </div>

                {/* Saved Delivery Address Card */}
                <div className="bg-white border border-[#D8D1C7] p-3.5 rounded-none space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1F1D1B]">
                      Saved Delivery Address
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsEditingAddress((prev) => !prev)}
                      className="text-xs font-semibold text-[#9C6B3F] hover:text-[#1F1D1B] underline cursor-pointer"
                    >
                      {isEditingAddress ? 'Cancel' : customer.defaultAddress ? 'Edit Address' : '+ Add Address'}
                    </button>
                  </div>

                  {isEditingAddress ? (
                    <form onSubmit={handleSaveProfileAddress} className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={addrLine}
                        onChange={(e) => setAddrLine(e.target.value)}
                        placeholder="Street Address, House / Flat No."
                        required
                        className="w-full px-3 py-2 bg-white border border-[#D8D1C7] text-xs text-[#1F1D1B] outline-none focus:border-[#1F1D1B]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          placeholder="City"
                          required
                          className="w-full px-3 py-2 bg-white border border-[#D8D1C7] text-xs text-[#1F1D1B] outline-none focus:border-[#1F1D1B]"
                        />
                        <input
                          type="text"
                          value={addrState}
                          onChange={(e) => setAddrState(e.target.value)}
                          placeholder="State"
                          required
                          className="w-full px-3 py-2 bg-white border border-[#D8D1C7] text-xs text-[#1F1D1B] outline-none focus:border-[#1F1D1B]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={addrPincode}
                          onChange={(e) => setAddrPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="6-Digit PIN Code"
                          required
                          className="w-full px-3 py-2 bg-white border border-[#D8D1C7] text-xs text-[#1F1D1B] outline-none focus:border-[#1F1D1B]"
                        />
                        <input
                          type="tel"
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value)}
                          placeholder="Phone Number"
                          className="w-full px-3 py-2 bg-white border border-[#D8D1C7] text-xs text-[#1F1D1B] outline-none focus:border-[#1F1D1B]"
                        />
                      </div>
                      <input
                        type="text"
                        value={addrLandmark}
                        onChange={(e) => setAddrLandmark(e.target.value)}
                        placeholder="Landmark (Optional)"
                        className="w-full px-3 py-2 bg-white border border-[#D8D1C7] text-xs text-[#1F1D1B] outline-none focus:border-[#1F1D1B]"
                      />
                      <button
                        type="submit"
                        disabled={savingAddress}
                        className="w-full bg-[#1F1D1B] hover:bg-[#383430] text-[#FAF8F5] py-2 text-xs uppercase tracking-widest font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {savingAddress ? 'Saving Address...' : 'Save Address to Profile'}
                      </button>
                    </form>
                  ) : customer.defaultAddress ? (
                    <div className="text-xs text-[#5E5852] leading-relaxed">
                      <p className="text-[#1F1D1B] font-medium">{customer.defaultAddress.address}</p>
                      {customer.defaultAddress.landmark && <p>Near {customer.defaultAddress.landmark}</p>}
                      <p>
                        {customer.defaultAddress.city}, {customer.defaultAddress.state} — {customer.defaultAddress.pincode}
                      </p>
                      {customer.phone && <p className="mt-0.5">Phone: {customer.phone}</p>}
                    </div>
                  ) : (
                    <p className="text-xs text-[#5E5852]">
                      No delivery address saved yet. Add one here or at checkout for faster orders.
                    </p>
                  )}
                </div>

                {/* Orders List */}
                {loadingOrders ? (
                  <div className="py-8 text-center text-[#5E5852]">
                    <span className="material-symbols-outlined text-[24px] animate-spin text-[#1F1D1B] block mb-2">
                      progress_activity
                    </span>
                    <span className="text-xs">Retrieving your orders...</span>
                  </div>
                ) : ordersError ? (
                  <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-none border border-red-200">
                    {ordersError}
                  </p>
                ) : patronOrders.length === 0 ? (
                  <div className="py-8 text-center bg-white border border-[#D8D1C7] rounded-none p-5">
                    <span className="material-symbols-outlined text-[32px] text-[#5E5852]/50 block mb-1">
                      shopping_bag
                    </span>
                    <h5 className="font-serif text-sm font-semibold text-[#1F1D1B] mb-1">
                      No Orders Placed Yet
                    </h5>
                    <p className="text-xs text-[#5E5852] mb-3">
                      Orders placed with <strong>{customer.email}</strong> will automatically appear here with real-time courier tracking.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsOrderLookupOpen(false)}
                      className="px-4 py-2 bg-[#1F1D1B] hover:bg-[#383430] text-white text-xs uppercase tracking-widest font-semibold rounded-none transition-colors cursor-pointer"
                    >
                      Explore Collections
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {patronOrders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white border border-[#D8D1C7] hover:border-[#1F1D1B]/50 rounded-none p-3.5 transition-all "
                      >
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#D8D1C7]">
                          <div>
                            <span className="font-mono text-xs font-bold text-[#1F1D1B]">
                              {order.orderNumber}
                            </span>
                            <span className="text-[11px] text-[#5E5852] block">
                              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 capitalize">
                              {order.status.replace('_', ' ')}
                            </span>
                            <p className="font-serif text-sm font-bold text-[#1F1D1B] mt-0.5">
                              ₹{order.pricing.total.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>

                        {/* Order Items preview */}
                        <div className="space-y-1.5 mb-2.5">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs text-[#1F1D1B]">
                              <span className="truncate max-w-[240px]">
                                {item.name} {item.finish ? `(${item.finish})` : ''}
                              </span>
                              <span className="text-[#5E5852] shrink-0">
                                Qty: {item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Courier Carrier & Tracking Button */}
                        <div className="flex items-center justify-between pt-2 border-t border-[#D8D1C7] text-[11px]">
                          <span className="text-[#5E5852] flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px] text-[#1F1D1B]">
                              local_shipping
                            </span>
                            <span>{order.shipping.trackingCarrier}</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              setIsOrderLookupOpen(false);
                              onViewOrderDetails(order);
                            }}
                            className="px-3 py-1 bg-[#1F1D1B] text-[#FAF8F5] text-xs font-semibold rounded-md hover:bg-[#383430] transition-colors flex items-center gap-1 cursor-pointer "
                          >
                            <span>Live Tracking</span>
                            <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* ── CASE 2: NOT LOGGED IN — PROMINENT GOOGLE SIGN IN ── */
              <div className="space-y-5">
                {/* Visual Google Card */}
                <div className="bg-white border-2 border-[#D8D1C7] p-5 rounded-none text-center space-y-4 ">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#FAF3EA] border border-[#9C6B3F]/40 flex items-center justify-center">
                    <GoogleGIcon className="w-7 h-7" />
                  </div>

                  <div>
                    <h4 className="font-serif text-base font-semibold text-[#1F1D1B] mb-1">
                      Access Your Patron Orders
                    </h4>
                    <p className="text-xs text-[#5E5852] max-w-xs mx-auto leading-relaxed">
                      Use your Google account to instantly see your placed orders, BlueDart waybill tracking, and invoices.
                    </p>
                  </div>

                  {/* Official Google Sign-In Button Container */}
                  <div className="flex flex-col items-center justify-center gap-2">
                    {googleClientId ? (
                      <div ref={googleBtnRef} className="min-h-[44px] flex items-center justify-center" />
                    ) : (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2">
                        Google Sign-In is initializing or waiting for GOOGLE_CLIENT_ID configuration.
                      </p>
                    )}
                    {authLoading && (
                      <p className="text-xs text-[#5E5852]">Verifying Google account...</p>
                    )}
                  </div>
                </div>

                {authError && (
                  <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-none border border-red-200">
                    {authError}
                  </p>
                )}

                {/* Direct Single Order ID Lookup Toggle */}
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowDirectLookup(!showDirectLookup)}
                    className="text-xs text-[#5E5852] hover:text-[#1F1D1B] underline transition-colors cursor-pointer"
                  >
                    {showDirectLookup ? 'Hide direct reference search' : 'Looking for a single order? Track by Order ID'}
                  </button>

                  {showDirectLookup && (
                    <form onSubmit={handleDirectLookup} className="mt-3 text-left space-y-2 animate-in fade-in-50 duration-150">
                      <input
                        type="text"
                        value={orderQuery}
                        onChange={(e) => setOrderQuery(e.target.value)}
                        placeholder="e.g. ORD-SJ-2026-..."
                        required
                        className="w-full px-3.5 py-2.5 bg-white border border-[#D8D1C7] rounded-none text-sm text-[#1F1D1B] focus:outline-none focus:border-[#1F1D1B]"
                      />
                      {directError && (
                        <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{directError}</p>
                      )}
                      <button
                        type="submit"
                        disabled={directLoading}
                        className="w-full bg-[#1F1D1B] hover:bg-[#383430] text-[#FAF8F5] py-2.5 rounded-none text-xs uppercase tracking-widest font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {directLoading ? 'Searching...' : 'Track Direct Delivery'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
