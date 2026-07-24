import { useState } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function Contact() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: 'General Enquiry', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      showToast(data.message, 'success');
      setForm({ name: '', email: '', subject: 'General Enquiry', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      <div className="text-center max-w-xl mx-auto mb-unit-xl">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-sm">Get in Touch</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Questions about an order, a bespoke piece, or just want to say hello? We'd love to hear
          from you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="md:col-span-1 flex flex-col gap-unit-lg">
          <ContactInfo icon="mail" title="Email Us" detail="hello@platedhouse.com" />
          <ContactInfo icon="call" title="Call Us" detail="+1 (555) 012-3456" />
          <ContactInfo icon="location_on" title="Visit Us" detail="123 Luminary Avenue, Suite 4, New York, NY" />
          <ContactInfo icon="schedule" title="Hours" detail="Mon - Sat, 9am - 6pm EST" />
        </div>

        <form
          onSubmit={handleSubmit}
          className="md:col-span-2 bg-white border border-outline-variant/40 rounded-xl p-unit-lg flex flex-col gap-unit-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-sm">
            <input required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            <input type="email" required placeholder="Your Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
          </div>
          <select
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="input-field"
          >
            <option>General Enquiry</option>
            <option>Order Support</option>
            <option>Bespoke Commission</option>
            <option>Press &amp; Partnerships</option>
          </select>
          <textarea
            required
            rows={6}
            placeholder="Your message..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="input-field resize-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="self-start shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}

function ContactInfo({ icon, title, detail }) {
  return (
    <div className="flex items-start gap-unit-sm">
      <span className="material-symbols-outlined text-primary text-2xl mt-0.5">{icon}</span>
      <div>
        <h3 className="font-label-md text-label-md text-on-surface">{title}</h3>
        <p className="font-body-md text-sm text-on-surface-variant">{detail}</p>
      </div>
    </div>
  );
}
