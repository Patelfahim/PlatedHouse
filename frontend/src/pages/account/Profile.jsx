import { useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/users/profile', form);
      await refreshUser();
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await api.put('/auth/update-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="flex flex-col gap-unit-lg">
      <section className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
        <h2 className="font-headline-md text-headline-md text-on-surface mb-unit-md">Profile Details</h2>
        <form onSubmit={handleProfileSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-unit-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Full Name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Phone</span>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Email</span>
            <input value={user?.email || ''} disabled className="input-field opacity-60 cursor-not-allowed" />
          </label>
          <button
            type="submit"
            disabled={savingProfile}
            className="self-start sm:col-span-2 shiny-gold-gradient text-white px-6 py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </section>

      <section className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
        <h2 className="font-headline-md text-headline-md text-on-surface mb-unit-md">Change Password</h2>
        <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-unit-sm">
          <input
            type="password"
            required
            placeholder="Current password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="input-field"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New password"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="input-field"
          />
          <input
            type="password"
            required
            placeholder="Confirm new password"
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            className="input-field"
          />
          <button
            type="submit"
            disabled={savingPw}
            className="self-start border border-primary text-primary px-6 py-2.5 rounded-full font-label-md text-label-md hover:bg-primary/5 disabled:opacity-60"
          >
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </section>
    </div>
  );
}
