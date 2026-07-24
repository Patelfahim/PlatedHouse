import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function ForgotPassword() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-margin-mobile py-unit-xl">
      <div className="text-center mb-unit-lg">
        <span className="material-symbols-outlined text-primary text-4xl mb-2">lock_reset</span>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Reset Your Password</h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Enter your email and we'll send you a link to reset your password.
        </p>
      </div>

      {sent ? (
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg text-center">
          <p className="font-body-md text-body-md text-on-surface-variant">
            If an account exists for <strong>{email}</strong>, reset instructions are on their way.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-unit-sm bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
          <label className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Email Address</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="shiny-gold-gradient text-white py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow disabled:opacity-60 mt-1"
          >
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}

      <p className="text-center font-body-md text-sm text-on-surface-variant mt-unit-md">
        <Link to="/login" className="text-primary hover:underline font-medium">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
