import { useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import { EmptyState } from '../../components/common/Bits';

const emptyAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
  isDefault: false,
};

export default function Addresses() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyAddress);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setForm(emptyAddress);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (addr) => {
    setForm(addr);
    setEditingId(addr._id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = editingId
        ? await api.put(`/users/addresses/${editingId}`, form)
        : await api.post('/users/addresses', form);
      setAddresses(data.addresses);
      await refreshUser();
      setModalOpen(false);
      showToast('Address saved.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (addressId) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      const { data } = await api.delete(`/users/addresses/${addressId}`);
      setAddresses(data.addresses);
      await refreshUser();
      showToast('Address removed.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
      <div className="flex items-center justify-between mb-unit-md">
        <h2 className="font-headline-md text-headline-md text-on-surface">Saved Addresses</h2>
        <button onClick={openCreate} className="shiny-gold-gradient text-white px-5 py-2 rounded-full font-label-sm text-label-sm">
          + Add Address
        </button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState icon="home_pin" title="No saved addresses" description="Add an address to speed up checkout next time." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-md">
          {addresses.map((addr) => (
            <div key={addr._id} className="border border-outline-variant rounded-lg p-unit-sm relative">
              {addr.isDefault && (
                <span className="absolute top-2 right-2 font-label-sm text-[10px] bg-primary-container/20 text-primary px-2 py-0.5 rounded-full">
                  Default
                </span>
              )}
              <p className="font-label-md text-label-md text-on-surface">{addr.label}</p>
              <p className="font-body-md text-sm text-on-surface-variant mt-1">
                {addr.fullName}<br />
                {addr.line1}{addr.line2 && `, ${addr.line2}`}<br />
                {addr.city}, {addr.state} {addr.postalCode}<br />
                {addr.country} · {addr.phone}
              </p>
              <div className="flex gap-unit-md mt-unit-sm">
                <button onClick={() => openEdit(addr)} className="font-label-sm text-label-sm text-primary hover:underline">
                  Edit
                </button>
                <button onClick={() => handleDelete(addr._id)} className="font-label-sm text-label-sm text-error hover:underline">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Address' : 'Add Address'}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-unit-sm">
          <input placeholder="Label (e.g. Home, Office)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="input-field sm:col-span-2" />
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-field sm:col-span-2" />
          <input required placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field sm:col-span-2" />
          <input required placeholder="Address Line 1" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} className="input-field sm:col-span-2" />
          <input placeholder="Address Line 2" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} className="input-field sm:col-span-2" />
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-field" />
          <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="input-field" />
          <input required placeholder="Postal Code" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="input-field" />
          <input required placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="input-field" />
          <label className="flex items-center gap-2 sm:col-span-2 font-body-md text-sm text-on-surface-variant">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
            Set as default address
          </label>
          <button type="submit" disabled={saving} className="sm:col-span-2 shiny-gold-gradient text-white py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Address'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
