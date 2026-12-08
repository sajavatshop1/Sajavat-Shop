import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { CommutesMap } from '../components/CommutesMap';
import { SupportPageShell } from '../components/SupportPageShell';
import { SiteSettings } from '../types';

interface ContactPageProps {
  setCurrentView: (view: string) => void;
  onSelectCategory?: (category: string) => void;
  siteSettings?: SiteSettings;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  setCurrentView,
  onSelectCategory,
  siteSettings
}) => {
  const { showToast, setIsOrderLookupOpen } = useCart();

  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<FormState | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormState, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Please enter your full name.';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (formData.phone.trim() && !/^[+0-9\s()-]{8,18}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number.';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Please enter your message.';
    } else if (formData.message.trim().length < 5) {
      newErrors.message = 'Please provide at least 5 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      showToast('Please check the required fields highlighted below.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
          message: formData.message.trim(),
          subject: 'Concierge Inquiry',
          preferredMethod: 'email'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit inquiry. Please try again.');
      }

      setSubmittedReference(data.referenceId);
      setSubmittedData({ ...formData });
      setSubmitError(null);
      showToast(data.message || `Inquiry received! Reference #${data.referenceId}`);
      window.scrollTo({ top: 250, behavior: 'smooth' });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Unable to connect to the atelier server. Please try again.';
      setSubmitError(errorMsg);
      showToast(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      message: ''
    });
    setErrors({});
    setSubmitError(null);
    setSubmittedReference(null);
    setSubmittedData(null);
  };

  const handleCopyReference = () => {
    if (submittedReference) {
      navigator.clipboard.writeText(submittedReference);
      setCopiedRef(true);
      showToast(`Copied #${submittedReference}`);
      setTimeout(() => setCopiedRef(false), 2500);
    }
  };

  return (
    <SupportPageShell activeSlug="contact" setCurrentView={setCurrentView}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Cols: The Form or Success State */}
            {/* Left 7 Cols: The Form or Success State */}
            <div className="lg:col-span-7 bg-white rounded-none border border-[#EDE3D6] p-5 sm:p-10 ">
              {submittedReference && submittedData ? (
                /* SUCCESS STATE */
                <div className="text-center py-6 sm:py-8">
                  <div className="w-14 h-14 rounded-full bg-[#FAF8F5] border border-[#9C6B3F] flex items-center justify-center mx-auto mb-4 text-[#1F1D1B]">
                    <span className="material-symbols-outlined text-2xl">check</span>
                  </div>

                  <span className="text-[11px] font-semibold tracking-widest uppercase text-[#9C6B3F] block mb-1">
                    Message Received
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1D1B] mb-2">
                    Thank You, {submittedData.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5E5852] max-w-md mx-auto mb-6 leading-relaxed">
                    Your inquiry has been received. Our concierge team will review your message and reply to <strong className="text-[#1F1D1B]">{submittedData.email}</strong> shortly.
                  </p>

                  {/* Reference Badge Card */}
                  <div className="bg-[#FAF7F2] border border-[#EADBCC] rounded-none p-4 mb-8 max-w-sm mx-auto flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[11px] text-[#8C7E7A] block">Reference Number</span>
                      <span className="font-mono font-semibold text-[#1F1D1B] text-sm">{submittedReference}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyReference}
                      className="px-3 py-1.5 rounded-none border border-[#9C6B3F] text-[#1F1D1B] hover:bg-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      {copiedRef ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="w-full sm:w-auto px-6 py-2.5 border border-[#1F1D1B] text-[#1F1D1B] hover:bg-[#1F1D1B]/5 rounded-none text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Send Another Message
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectCategory) onSelectCategory('all');
                        setCurrentView('shop');
                      }}
                      className="w-full sm:w-auto px-6 py-2.5 bg-[#1F1D1B] text-[#FAF8F5] hover:bg-[#383430] rounded-none text-xs font-medium uppercase tracking-wider transition-colors  cursor-pointer"
                    >
                      Return to Shop
                    </button>
                  </div>
                </div>
              ) : (
                /* CLEAN, PREMIUM INQUIRY FORM */
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="mb-6">
                    <h2 className="font-serif text-2xl text-[#1F1D1B] mb-1.5">
                      Send a Message
                    </h2>
                    <p className="text-xs sm:text-sm text-[#7A6E6A]">
                      Fill out the fields below and we will respond as soon as possible.
                    </p>
                  </div>

                  {/* Submission Error Alert */}
                  {submitError && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-none flex items-start gap-3 text-xs text-red-800">
                      <span className="material-symbols-outlined text-[18px] text-red-600 shrink-0 mt-0.5">
                        error
                      </span>
                      <p className="text-red-700 leading-relaxed">{submitError}</p>
                    </div>
                  )}

                  {/* Row 1: Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block text-xs font-medium text-[#4A3E3B] mb-1.5">
                        Full Name <span className="text-[#1F1D1B]">*</span>
                      </label>
                      <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        value={formData.name}
                        onChange={e => {
                          setFormData(prev => ({ ...prev, name: e.target.value }));
                          if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
                        }}
                        className={`w-full px-4 py-2.5 text-xs sm:text-sm bg-[#FCFBF9] border rounded-none outline-none transition-all ${
                          errors.name
                            ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400'
                            : 'border-[#E6DDD3] focus:border-[#1F1D1B] focus:bg-white focus:ring-2 focus:ring-[#1F1D1B]/10'
                        }`}
                      />
                      {errors.name && (
                        <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-xs font-medium text-[#4A3E3B] mb-1.5">
                        Email Address <span className="text-[#1F1D1B]">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={e => {
                          setFormData(prev => ({ ...prev, email: e.target.value }));
                          if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
                        }}
                        className={`w-full px-4 py-2.5 text-xs sm:text-sm bg-[#FCFBF9] border rounded-none outline-none transition-all ${
                          errors.email
                            ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400'
                            : 'border-[#E6DDD3] focus:border-[#1F1D1B] focus:bg-white focus:ring-2 focus:ring-[#1F1D1B]/10'
                        }`}
                      />
                      {errors.email && (
                        <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Phone */}
                  <div>
                    <label htmlFor="phone" className="block text-xs font-medium text-[#4A3E3B] mb-1.5">
                      Phone / WhatsApp <span className="text-[#A69792] text-[11px] font-normal">(Optional)</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={e => {
                        setFormData(prev => ({ ...prev, phone: e.target.value }));
                        if (errors.phone) setErrors(prev => ({ ...prev, phone: undefined }));
                      }}
                      className={`w-full px-4 py-2.5 text-xs sm:text-sm bg-[#FCFBF9] border rounded-none outline-none transition-all ${
                        errors.phone
                          ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400'
                          : 'border-[#E6DDD3] focus:border-[#1F1D1B] focus:bg-white focus:ring-2 focus:ring-[#1F1D1B]/10'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>
                    )}
                  </div>

                  {/* Row 3: Message */}
                  <div>
                    <label htmlFor="message" className="block text-xs font-medium text-[#4A3E3B] mb-1.5">
                      Your Message <span className="text-[#1F1D1B]">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={5}
                      value={formData.message}
                      onChange={e => {
                        setFormData(prev => ({ ...prev, message: e.target.value }));
                        if (errors.message) setErrors(prev => ({ ...prev, message: undefined }));
                      }}
                      className={`w-full p-4 text-xs sm:text-sm bg-[#FCFBF9] border rounded-none outline-none transition-all resize-y leading-relaxed ${
                        errors.message
                          ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400'
                          : 'border-[#E6DDD3] focus:border-[#1F1D1B] focus:bg-white focus:ring-2 focus:ring-[#1F1D1B]/10'
                      }`}
                    />
                    {errors.message && (
                      <p className="text-[11px] text-red-600 mt-1">{errors.message}</p>
                    )}
                  </div>

                  {/* Submit Button & Subtext */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="py-3 px-8 bg-[#1F1D1B] hover:bg-[#383430] text-[#FAF8F5] rounded-none text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all  flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <span className="material-symbols-outlined text-[17px]">send</span>
                        </>
                      )}
                    </button>
                    <span className="text-[11px] text-[#8C7E7A]">
                      Typical response within 4 hours
                    </span>
                  </div>
                </form>
              )}
            </div>

            {/* Right 5 Cols: Unified Atelier Concierge Card */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-none border border-[#EDE3D6] p-5 sm:p-8 space-y-6">
                <div>
                  <span className="text-[10px] font-semibold tracking-widest uppercase text-[#9C6B3F] block mb-1">
                    Direct Assistance
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl text-[#1F1D1B]">
                    Atelier Concierge
                  </h3>
                  <p className="text-xs text-[#7A6E6A] mt-1 leading-relaxed">
                    Our team is available for styling guidance, bridal hampers, and order inquiries.
                  </p>
                </div>

                {/* WhatsApp Quick Channel */}
                <a
                  href={siteSettings?.socialWhatsapp || 'https://wa.me/919811234567'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-none bg-[#FBF8F3] hover:bg-[#F5EFE6] border border-[#EADBCC] transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-none bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">chat</span>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-[#1F1D1B] block group-hover:text-[#1F1D1B] transition-colors">
                        WhatsApp Concierge
                      </span>
                      <span className="text-[11px] text-[#7A6E6A]">
                        {siteSettings?.contactPhone || '+91 98112 34567'}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-100/70 px-2.5 py-1 rounded-full">
                    Chat
                  </span>
                </a>

                {/* Direct Touchpoints List */}
                <div className="space-y-4 pt-2 border-t border-[#F0E6D8]">
                  {/* Email */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-none bg-[#FFFFFF] border border-[#EADBCC] flex items-center justify-center text-[#1F1D1B] shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[18px]">mail</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A69792] block">
                        Email
                      </span>
                      <a
                        href={`mailto:${siteSettings?.contactEmail || 'concierge@sajavat.com'}`}
                        className="text-xs sm:text-sm font-medium text-[#1F1D1B] hover:underline"
                      >
                        {siteSettings?.contactEmail || 'concierge@sajavat.com'}
                      </a>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-none bg-[#FFFFFF] border border-[#EADBCC] flex items-center justify-center text-[#1F1D1B] shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[18px]">call</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A69792] block">
                        Helpline
                      </span>
                      <a
                        href={`tel:${(siteSettings?.contactPhone || '+91 98112 34567').replace(/[^0-9+]/g, '')}`}
                        className="text-xs sm:text-sm font-medium text-[#1F1D1B] hover:text-[#1F1D1B]"
                      >
                        {siteSettings?.contactPhone || '+91 98112 34567'}
                      </a>
                      <p className="text-[11px] text-[#8C7E7A] mt-0.5">
                        Mon – Sat: 9:30 AM – 7:30 PM IST
                      </p>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-3.5 pt-2 border-t border-[#F0E6D8]">
                    <div className="w-9 h-9 rounded-none bg-[#FFFFFF] border border-[#EADBCC] flex items-center justify-center text-[#1F1D1B] shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[18px]">location_on</span>
                    </div>
                    <div className="text-xs text-[#7A6E6A]">
                      <strong className="text-[#1F1D1B] block font-medium">Flagship Atelier &amp; Foundry</strong>
                      <span>{siteSettings?.contactAddress || 'Sajavat Atelier, 14 Heritage Lane, Moradabad, UP 244001'}</span>
                    </div>
                  </div>
                </div>

                {/* Subtle Order Track Action */}
                <div className="pt-4 border-t border-[#F0E6D8] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-medium text-[#1F1D1B] block">Have an active order?</span>
                    <span className="text-[11px] text-[#8C7E7A]">Check live dispatch checkpoints</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOrderLookupOpen(true)}
                    className="px-3.5 py-1.5 rounded-none border border-[#1F1D1B] text-[#1F1D1B] hover:bg-[#1F1D1B]/5 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Track Order
                  </button>
                </div>
              </div>
            </div>
          </div>
          <CommutesMap />
    </SupportPageShell>
  );
};
