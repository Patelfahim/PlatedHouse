import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function AdminEmailBlast() {
  const { showToast } = useToast();
  const [stats, setStats] = useState({ subscriberCount: 0 });
  const [form, setForm] = useState({ subject: '', html: '', previewText: '' });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    api.get('/admin/email-blast/stats').then(({ data }) => setStats(data)).catch(() => {});
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!window.confirm(`Send this email to all ${stats.subscriberCount} subscribers? This cannot be undone.`)) return;
    setSending(true);
    setResult(null);
    try {
      const { data } = await api.post('/admin/email-blast', form);
      setResult(data);
      showToast(data.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const TEMPLATES = [
    {
      label: 'New Collection',
      subject: '✦ New Collection Arrived at Plated House',
      previewText: 'Discover our latest pieces',
      html: `<h2 style="font-family:Georgia,serif;color:#735c00;">New Collection ✦</h2>
<p>Hi there,</p>
<p>Our newest collection has just landed — and it's worth seeing.</p>
<p>Shop the latest pieces before your size sells out.</p>
<div style="text-align:center;margin:24px 0;">
  <a href="{{STORE_URL}}/shop?sort=newest" style="background:linear-gradient(135deg,#d4af37,#ffe088,#d4af37);color:#241a00;padding:14px 32px;border-radius:32px;text-decoration:none;font-weight:bold;">Shop New Arrivals →</a>
</div>`,
    },
    {
      label: 'Flash Sale',
      subject: '🔥 Flash Sale — Today Only!',
      previewText: 'Limited-time deals on premium pieces',
      html: `<h2 style="font-family:Georgia,serif;color:#ba1a1a;">Flash Sale — Today Only 🔥</h2>
<p>Hi there,</p>
<p>For the next 24 hours, selected pieces are available at exclusive flash-sale prices.</p>
<p>Once the timer hits zero, prices go back to normal — no exceptions.</p>
<div style="text-align:center;margin:24px 0;">
  <a href="{{STORE_URL}}/flash-sales" style="background:#ba1a1a;color:#fff;padding:14px 32px;border-radius:32px;text-decoration:none;font-weight:bold;">See Flash Sale Deals →</a>
</div>`,
    },
    {
      label: 'Loyalty Reward',
      subject: '⭐ You have loyalty points waiting!',
      previewText: 'Redeem your Plated House points',
      html: `<h2 style="font-family:Georgia,serif;color:#735c00;">Your Points Are Waiting ⭐</h2>
<p>Hi there,</p>
<p>Just a reminder — you may have Plated House loyalty points ready to redeem on your next order.</p>
<p>Every $1 you spend earns points. Every 100 points = $5 off.</p>
<div style="text-align:center;margin:24px 0;">
  <a href="{{STORE_URL}}/account/loyalty" style="background:linear-gradient(135deg,#d4af37,#ffe088,#d4af37);color:#241a00;padding:14px 32px;border-radius:32px;text-decoration:none;font-weight:bold;">Check My Points →</a>
</div>`,
    },
  ];

  const applyTemplate = (t) => setForm({ subject: t.subject, html: t.html, previewText: t.previewText });

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-unit-lg">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Email Marketing</h1>
          <p className="font-body-md text-sm text-on-surface-variant">
            {stats.subscriberCount} subscriber{stats.subscriberCount !== 1 ? 's' : ''} on your list
          </p>
        </div>
      </div>

      {/* Quick templates */}
      <div className="mb-unit-lg">
        <p className="font-label-md text-label-md text-on-surface mb-unit-sm">Quick Templates</p>
        <div className="flex flex-wrap gap-unit-sm">
          {TEMPLATES.map((t) => (
            <button key={t.label} onClick={() => applyTemplate(t)}
              className="px-4 py-2 rounded-full border border-outline-variant font-label-sm text-label-sm text-on-surface-variant hover:border-primary hover:text-primary transition-colors">
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSend} className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg flex flex-col gap-unit-md">
        <label className="flex flex-col gap-1">
          <span className="font-label-sm text-label-sm text-on-surface-variant">Subject Line *</span>
          <input required value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            placeholder="e.g. ✦ New Collection Arrived at Plated House" className="input-field" />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label-sm text-label-sm text-on-surface-variant">Preview Text <span className="opacity-60">(shown after subject in inbox)</span></span>
          <input value={form.previewText} onChange={(e) => setForm((f) => ({ ...f, previewText: e.target.value }))}
            placeholder="e.g. Discover our latest handcrafted pieces..." className="input-field" />
        </label>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Email Body (HTML) *</span>
            <button type="button" onClick={() => setPreview((p) => !p)}
              className="font-label-sm text-label-sm text-primary hover:underline flex items-center gap-1">
              <span className="material-symbols-outlined text-base">{preview ? 'code' : 'preview'}</span>
              {preview ? 'Edit HTML' : 'Preview'}
            </button>
          </div>
          {preview ? (
            <div className="border border-outline-variant rounded-lg p-4 min-h-[280px] bg-white overflow-auto"
              dangerouslySetInnerHTML={{ __html: form.html }} />
          ) : (
            <textarea required rows={12} value={form.html} onChange={(e) => setForm((f) => ({ ...f, html: e.target.value }))}
              placeholder="<h2>Hello!</h2><p>Your message here...</p>"
              className="input-field resize-y font-mono text-sm" />
          )}
          <p className="font-body-md text-xs text-on-surface-variant opacity-60">
            The email is automatically wrapped in Plated House branding (header + footer). You only need to write the inner content.
          </p>
        </div>

        <div className="flex items-center gap-unit-md pt-unit-sm border-t border-outline-variant/30">
          <button type="submit" disabled={sending || stats.subscriberCount === 0}
            className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg disabled:opacity-60 flex items-center gap-2">
            <span className="material-symbols-outlined text-base">send</span>
            {sending ? 'Sending...' : `Send to ${stats.subscriberCount} Subscribers`}
          </button>
          {stats.subscriberCount === 0 && (
            <p className="font-body-md text-sm text-on-surface-variant opacity-60">No subscribers yet.</p>
          )}
        </div>

        {result && (
          <div className={`rounded-xl p-unit-md ${result.failed > 0 ? 'bg-yellow-50 border border-yellow-200' : 'bg-green-50 border border-green-200'}`}>
            <p className="font-label-md text-label-md text-on-surface">{result.message}</p>
            <p className="font-body-md text-sm text-on-surface-variant mt-1">
              Sent: {result.sent} · Failed: {result.failed} · Total: {result.total}
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
