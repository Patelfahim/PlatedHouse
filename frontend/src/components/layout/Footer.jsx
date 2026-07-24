import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import LogoMark from '../common/LogoMark';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/newsletter', { email });
      showToast(data.message, 'success');
      setEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="w-full py-unit-xl bg-surface-container-lowest border-t border-outline-variant mt-unit-xl">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <div className="col-span-1">
          <div className="flex items-center gap-2 mb-unit-sm">
            <LogoMark size={28} />
            <h3 className="font-headline-md text-headline-md text-primary">Plated House</h3>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mb-unit-md">
            Bringing the world of luxury jewellery to your doorstep with unmatched clarity and
            craftsmanship.
          </p>
          <div className="flex gap-unit-md">
            <span className="material-symbols-outlined text-primary cursor-pointer hover:opacity-70">
              public
            </span>
            <span className="material-symbols-outlined text-primary cursor-pointer hover:opacity-70">
              photo_camera
            </span>
            <span className="material-symbols-outlined text-primary cursor-pointer hover:opacity-70">
              mail
            </span>
          </div>
        </div>

        <div className="col-span-1">
          <h4 className="font-label-md text-label-md text-on-surface mb-unit-md uppercase tracking-widest">
            Collections
          </h4>
          <ul className="space-y-unit-sm">
            {[
              { label: 'Necklaces', to: '/collections/necklaces' },
              { label: 'Rings', to: '/collections/rings' },
              { label: 'Earrings', to: '/collections/earrings' },
              { label: 'Combo Sets', to: '/collections/combo-sets' },
              { label: '🔥 Flash Sales', to: '/flash-sales' },
              { label: 'Bespoke Commission', to: '/bespoke' },
            ].map((c) => (
              <li key={c.label}>
                <Link to={c.to} className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-all">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-1">
          <h4 className="font-label-md text-label-md text-on-surface mb-unit-md uppercase tracking-widest">
            Client Care
          </h4>
          <ul className="space-y-unit-sm">
            <li>
              <Link to="/our-story" className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-all">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-all">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/account/orders" className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-all">
                Track Order
              </Link>
            </li>
            <li>
              <span className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-all cursor-pointer">
                Shipping &amp; Returns
              </span>
            </li>
          </ul>
        </div>

        <div className="col-span-1">
          <h4 className="font-label-md text-label-md text-on-surface mb-unit-md uppercase tracking-widest">
            Newsletter
          </h4>
          <p className="font-body-md text-body-md text-on-surface-variant mb-unit-md">
            Join for exclusive access to new arrivals.
          </p>
          <form onSubmit={handleSubscribe} className="flex">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="bg-surface-container-low border border-outline-variant rounded-l-lg px-unit-md py-unit-sm w-full focus:ring-1 focus:ring-primary focus:border-primary outline-none text-body-md"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary text-white px-unit-md py-unit-sm rounded-r-lg hover:bg-primary/90 transition-all disabled:opacity-60"
            >
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop mt-unit-xl pt-unit-md border-t border-outline-variant/30 flex flex-col md:flex-row justify-between items-center gap-unit-md">
        <p className="font-body-md text-body-md text-on-surface-variant opacity-60">
          © {new Date().getFullYear()} Plated House. All Rights Reserved.
        </p>
        <div className="flex gap-unit-lg">
          <span className="font-label-sm text-label-sm text-on-surface-variant cursor-pointer hover:text-primary">
            Privacy Policy
          </span>
          <span className="font-label-sm text-label-sm text-on-surface-variant cursor-pointer hover:text-primary">
            Terms of Service
          </span>
        </div>
      </div>
    </footer>
  );
}
