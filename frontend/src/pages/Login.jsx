import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LogoMark from '../components/common/LogoMark';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');
      navigate(user.role === 'admin' && from === '/' ? '/admin' : from, { replace: true });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-margin-mobile py-unit-xl">
      <div className="text-center mb-unit-lg">
        <span className="inline-flex justify-center mb-2"><LogoMark size={44} /></span>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Welcome Back</h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Sign in to continue your Plated House journey.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-unit-sm bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
        <label className="flex flex-col gap-1">
          <span className="font-label-sm text-label-sm text-on-surface-variant">Email Address</span>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-field"
            placeholder="you@example.com"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label-sm text-label-sm text-on-surface-variant">Password</span>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input-field"
            placeholder="••••••••"
          />
        </label>

        <div className="text-right">
          <Link to="/forgot-password" className="font-label-sm text-label-sm text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="shiny-gold-gradient text-white py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow disabled:opacity-60 mt-1"
        >
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <p className="text-center font-body-md text-sm text-on-surface-variant mt-unit-md">
        New to Plated House?{' '}
        <Link to="/register" className="text-primary hover:underline font-medium">
          Create an account
        </Link>
      </p>

      <p className="text-center font-body-md text-xs text-on-surface-variant opacity-60 mt-unit-md">
        Demo admin login: admin@platedhouse.com / Admin@12345 (after running the seed script)
      </p>
    </div>
  );
}
