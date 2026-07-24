import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PIECE_TYPES = ['Necklace', 'Ring', 'Earrings', 'Bracelet', 'Anklet', 'Maang Tikka', 'Combo Set', 'Other'];
const METALS = ['Gold Plated', 'Rose Gold Plated', 'Silver Plated', 'Platinum Plated', 'Kundan', 'Oxidized Silver', 'Not Sure'];
const OCCASIONS = ['Wedding', 'Anniversary', 'Birthday', 'Engagement', 'Festive', 'Everyday Wear', 'Corporate Gift', 'Other'];

const steps = ['Piece Details', 'Design Brief', 'Budget & Timeline', 'Your Info'];

export default function Bespoke() {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const [form, setForm] = useState({
    pieceType: '',
    metal: 'Gold Plated',
    gemstones: '',
    occasion: '',
    description: '',
    referenceImages: [],
    budgetMin: '',
    budgetMax: '',
    deliveryDate: '',
    quantity: 1,
    guestName: user?.name || '',
    guestEmail: user?.email || '',
    guestPhone: user?.phone || '',
  });

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingImages(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      const { data } = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, referenceImages: [...f.referenceImages, ...data.urls] }));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingImages(false);
    }
  };

  const removeImage = (idx) => setForm((f) => ({ ...f, referenceImages: f.referenceImages.filter((_, i) => i !== idx) }));

  const canNext = [
    () => !!form.pieceType,
    () => form.description.trim().length >= 20,
    () => true,
    () => isAuthenticated || (form.guestName && form.guestEmail),
  ];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        budgetMin: Number(form.budgetMin) || 0,
        budgetMax: Number(form.budgetMax) || 0,
        quantity: Number(form.quantity) || 1,
        deliveryDate: form.deliveryDate || undefined,
      };
      if (isAuthenticated) {
        delete payload.guestName;
        delete payload.guestEmail;
        delete payload.guestPhone;
      }
      const { data } = await api.post('/bespoke', payload);
      setSubmitted(data.request);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-margin-mobile py-unit-xl text-center">
        <span className="material-symbols-outlined text-6xl text-primary mb-unit-md">auto_awesome</span>
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-sm">
          Your Bespoke Request is In!
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-unit-lg">
          Request <strong className="text-primary">{submitted.requestNumber}</strong> has been received.
          Our artisans will review your vision and get back to you with a personalised quote within{' '}
          <strong>2–3 business days</strong>.
        </p>
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg text-left mb-unit-lg">
          <div className="grid grid-cols-2 gap-unit-sm text-sm">
            <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Piece Type</p><p className="font-body-md text-on-surface">{submitted.pieceType}</p></div>
            <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Metal</p><p className="font-body-md text-on-surface">{submitted.metal}</p></div>
            {submitted.occasion && <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Occasion</p><p className="font-body-md text-on-surface">{submitted.occasion}</p></div>}
            {submitted.budgetMax > 0 && <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Budget</p><p className="font-body-md text-on-surface">${submitted.budgetMin}–${submitted.budgetMax}</p></div>}
          </div>
        </div>
        <div className="flex flex-wrap gap-unit-md justify-center">
          {isAuthenticated && (
            <Link to="/account/bespoke" className="border border-primary text-primary px-7 py-3 rounded-full font-label-md text-label-md hover:bg-primary/5">
              Track My Requests
            </Link>
          )}
          <Link to="/shop" className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      {/* Hero */}
      <div className="text-center mb-unit-xl">
        <span className="material-symbols-outlined text-primary text-4xl mb-2">draw</span>
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-sm">Bespoke Commission</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mx-auto">
          Can't find the perfect piece? Let our artisans craft one exclusively for you. Share your
          vision — we'll bring it to life in lustrous detail.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center mb-unit-xl overflow-x-auto scrollbar-none">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center flex-1 min-w-0">
            <div className={`flex flex-col items-center flex-shrink-0 ${i <= step ? 'text-primary' : 'text-on-surface-variant opacity-40'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-label-md text-label-md border-2 transition-colors ${i < step ? 'shiny-gold-gradient text-white border-transparent' : i === step ? 'border-primary text-primary bg-primary/10' : 'border-outline-variant'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className="font-label-sm text-[10px] mt-1 whitespace-nowrap hidden sm:block">{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 ${i < step ? 'bg-primary' : 'bg-outline-variant'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Form card */}
      <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
        {/* Step 0 — Piece Details */}
        {step === 0 && (
          <div className="flex flex-col gap-unit-md">
            <h2 className="font-headline-md text-headline-md text-on-surface">What would you like made?</h2>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-2">Piece Type *</p>
              <div className="flex flex-wrap gap-2">
                {PIECE_TYPES.map((t) => (
                  <button key={t} type="button" onClick={() => set('pieceType', t)}
                    className={`px-4 py-2.5 rounded-full border font-label-md text-label-md transition-colors ${form.pieceType === t ? 'shiny-gold-gradient text-white border-transparent' : 'border-outline-variant text-on-surface-variant hover:border-primary'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-2">Preferred Metal</p>
              <div className="flex flex-wrap gap-2">
                {METALS.map((m) => (
                  <button key={m} type="button" onClick={() => set('metal', m)}
                    className={`px-4 py-2 rounded-full border font-label-sm text-label-sm transition-colors ${form.metal === m ? 'bg-primary text-white border-primary' : 'border-outline-variant text-on-surface-variant hover:border-primary'}`}>
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Gemstones / Stones (optional)</span>
              <input value={form.gemstones} onChange={(e) => set('gemstones', e.target.value)} placeholder="e.g. emeralds, freshwater pearls, moissanite" className="input-field" />
            </label>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-2">Occasion (optional)</p>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((o) => (
                  <button key={o} type="button" onClick={() => set('occasion', form.occasion === o ? '' : o)}
                    className={`px-3 py-2 rounded-full border font-label-sm text-label-sm transition-colors ${form.occasion === o ? 'bg-primary/10 text-primary border-primary' : 'border-outline-variant text-on-surface-variant hover:border-primary'}`}>
                    {o}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 1 — Design Brief */}
        {step === 1 && (
          <div className="flex flex-col gap-unit-md">
            <h2 className="font-headline-md text-headline-md text-on-surface">Describe your vision</h2>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Design Description * <span className="opacity-60">(min. 20 characters)</span></span>
              <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={5} placeholder="Describe the piece in as much detail as possible — style, dimensions, inspiration, how you plan to wear it, anything goes..." className="input-field resize-none" />
              <span className={`font-label-sm text-xs self-end ${form.description.length < 20 ? 'text-error' : 'text-on-surface-variant opacity-60'}`}>
                {form.description.length} / 20 min
              </span>
            </label>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-2">Reference Images (optional)</p>
              <p className="font-body-md text-xs text-on-surface-variant opacity-60 mb-2">Upload photos of styles you love — Pinterest screenshots, magazine clippings, anything that shows the vibe you're going for.</p>
              <div className="flex flex-wrap gap-unit-sm mb-unit-sm">
                {form.referenceImages.map((img, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-outline-variant group">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeImage(idx)} className="absolute top-0.5 right-0.5 bg-white/90 rounded-full w-5 h-5 flex items-center justify-center text-error text-xs">✕</button>
                  </div>
                ))}
              </div>
              <label className="cursor-pointer border border-dashed border-outline-variant rounded-lg px-5 py-3 font-label-sm text-label-sm text-on-surface-variant hover:border-primary hover:text-primary inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">add_photo_alternate</span>
                {uploadingImages ? 'Uploading...' : 'Upload Reference Images'}
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploadingImages} />
              </label>
            </div>
          </div>
        )}

        {/* Step 2 — Budget & Timeline */}
        {step === 2 && (
          <div className="flex flex-col gap-unit-md">
            <h2 className="font-headline-md text-headline-md text-on-surface">Budget &amp; Timeline</h2>
            <div className="grid grid-cols-2 gap-unit-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Min Budget ($)</span>
                <input type="number" min="0" value={form.budgetMin} onChange={(e) => set('budgetMin', e.target.value)} placeholder="e.g. 200" className="input-field" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Max Budget ($)</span>
                <input type="number" min="0" value={form.budgetMax} onChange={(e) => set('budgetMax', e.target.value)} placeholder="e.g. 500" className="input-field" />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Needed By (optional)</span>
              <input type="date" value={form.deliveryDate} onChange={(e) => set('deliveryDate', e.target.value)} min={new Date().toISOString().split('T')[0]} className="input-field" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Quantity</span>
              <input type="number" min="1" max="50" value={form.quantity} onChange={(e) => set('quantity', e.target.value)} className="input-field max-w-[120px]" />
            </label>
            <div className="bg-surface-container-low rounded-xl p-unit-md">
              <h3 className="font-label-md text-label-md text-on-surface mb-unit-sm">What happens next?</h3>
              <div className="flex flex-col gap-unit-sm">
                {[
                  ['1', 'Submit your request (this form)'],
                  ['2', 'Our artisans review it within 2–3 business days'],
                  ['3', 'We send you a personalised quote by email'],
                  ['4', 'Accept the quote → production begins'],
                  ['5', 'Your bespoke piece ships to your door'],
                ].map(([n, text]) => (
                  <div key={n} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full shiny-gold-gradient text-white flex items-center justify-center font-label-sm text-[11px] flex-shrink-0">{n}</span>
                    <span className="font-body-md text-sm text-on-surface-variant">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 3 — Your Info (guests only) */}
        {step === 3 && (
          <div className="flex flex-col gap-unit-md">
            <h2 className="font-headline-md text-headline-md text-on-surface">Almost there!</h2>
            {isAuthenticated ? (
              <div className="bg-surface-container-low rounded-xl p-unit-md flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">verified_user</span>
                <div>
                  <p className="font-label-md text-label-md text-on-surface">Logged in as {user.name}</p>
                  <p className="font-body-md text-xs text-on-surface-variant">{user.email} — we'll send your quote here.</p>
                </div>
              </div>
            ) : (
              <>
                <p className="font-body-md text-sm text-on-surface-variant">
                  <Link to="/login" className="text-primary hover:underline">Log in</Link> for a faster experience, or continue as a guest.
                </p>
                <label className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Full Name *</span>
                  <input required value={form.guestName} onChange={(e) => set('guestName', e.target.value)} className="input-field" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Email Address * <span className="opacity-60">(we'll send your quote here)</span></span>
                  <input type="email" required value={form.guestEmail} onChange={(e) => set('guestEmail', e.target.value)} className="input-field" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Phone (optional)</span>
                  <input value={form.guestPhone} onChange={(e) => set('guestPhone', e.target.value)} className="input-field" />
                </label>
              </>
            )}

            {/* Summary */}
            <div className="border border-outline-variant/40 rounded-xl p-unit-md">
              <h3 className="font-label-md text-label-md text-on-surface mb-unit-sm">Request Summary</h3>
              <div className="grid grid-cols-2 gap-x-unit-md gap-y-1 text-sm">
                <span className="text-on-surface-variant">Piece</span><span className="text-on-surface font-medium">{form.pieceType}</span>
                <span className="text-on-surface-variant">Metal</span><span className="text-on-surface">{form.metal}</span>
                {form.occasion && <><span className="text-on-surface-variant">Occasion</span><span className="text-on-surface">{form.occasion}</span></>}
                {form.budgetMax > 0 && <><span className="text-on-surface-variant">Budget</span><span className="text-on-surface">${form.budgetMin || 0}–${form.budgetMax}</span></>}
                {form.referenceImages.length > 0 && <><span className="text-on-surface-variant">Images</span><span className="text-on-surface">{form.referenceImages.length} attached</span></>}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-unit-lg pt-unit-md border-t border-outline-variant/30">
          <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}
            className="border border-outline-variant text-on-surface-variant px-6 py-2.5 rounded-full font-label-md text-label-md disabled:opacity-40 hover:border-primary hover:text-primary transition-colors">
            Back
          </button>
          {step < steps.length - 1 ? (
            <button onClick={() => setStep((s) => s + 1)} disabled={!canNext[step]()}
              className="shiny-gold-gradient text-white px-7 py-2.5 rounded-full font-label-md text-label-md disabled:opacity-40 shadow-md hover:shadow-lg transition-shadow">
              Next
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting || !canNext[step]()}
              className="shiny-gold-gradient text-white px-7 py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60 shadow-md hover:shadow-lg transition-shadow flex items-center gap-2">
              {submitting ? 'Submitting...' : <>
                <span className="material-symbols-outlined text-base">send</span>
                Submit Request
              </>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
