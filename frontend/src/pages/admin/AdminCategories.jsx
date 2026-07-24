import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Spinner from '../../components/common/Spinner';
import Modal from '../../components/common/Modal';
import { EmptyState } from '../../components/common/Bits';
import { useToast } from '../../context/ToastContext';

const emptyForm = {
  name: '',
  description: '',
  tagline: '',
  image: '',
  badge: '',
  isFeatured: false,
  isActive: true,
  order: 0,
};

export default function AdminCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchCategories = () => {
    setLoading(true);
    api.get('/categories?all=true').then(({ data }) => setCategories(data.categories)).finally(() => setLoading(false));
  };

  useEffect(fetchCategories, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setForm({ ...emptyForm, ...cat });
    setEditingId(cat._id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        showToast('Category updated.', 'success');
      } else {
        await api.post('/categories', form);
        showToast('Category created.', 'success');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete "${cat.name}"?`)) return;
    try {
      await api.delete(`/categories/${cat._id}`);
      showToast('Category deleted.', 'success');
      fetchCategories();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('images', file);
      const { data } = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, image: data.urls[0] }));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-unit-lg">
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Categories</h1>
        <button onClick={openCreate} className="shiny-gold-gradient text-white px-5 py-2.5 rounded-full font-label-md text-label-md">
          + Add Category
        </button>
      </div>

      {loading ? (
        <Spinner fullScreen />
      ) : categories.length === 0 ? (
        <EmptyState icon="category" title="No categories yet" description="Create your first category to start adding products." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-unit-md">
          {categories.map((cat) => (
            <div key={cat._id} className="bg-white border border-outline-variant/40 rounded-xl overflow-hidden">
              {cat.image && (
                <div className="aspect-[16/9] bg-surface-container-low">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-unit-md">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-headline-md text-headline-md text-on-surface">{cat.name}</h3>
                  <span className={`font-label-sm text-[10px] px-2 py-0.5 rounded-full ${cat.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {cat.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="font-body-md text-sm text-on-surface-variant mb-2">{cat.description}</p>
                <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-unit-sm">
                  {cat.productCount || 0} products
                </p>
                <div className="flex gap-unit-md">
                  <button onClick={() => openEdit(cat)} className="font-label-sm text-label-sm text-primary hover:underline">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(cat)} className="font-label-sm text-label-sm text-error hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-unit-sm">
          <input required placeholder="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          <textarea placeholder="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" />
          <input placeholder="Tagline (shown on category banners)" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="input-field" />

          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Category Image</span>
            {form.image && (
              <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border border-outline-variant mb-1">
                <img src={form.image} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, image: '' })}
                  className="absolute top-1.5 right-1.5 bg-white/90 rounded-full w-6 h-6 flex items-center justify-center text-error text-sm"
                  aria-label="Remove image"
                >
                  ✕
                </button>
              </div>
            )}
            <div className="flex items-center gap-unit-sm flex-wrap">
              <label className="cursor-pointer border border-dashed border-outline-variant rounded-lg px-4 py-2 font-label-sm text-label-sm text-on-surface-variant hover:border-primary hover:text-primary">
                {uploading ? 'Uploading...' : form.image ? 'Replace Image' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>
              <span className="font-body-md text-xs text-on-surface-variant opacity-60">or paste a URL:</span>
              <input
                placeholder="https://..."
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="input-field flex-1 min-w-[160px]"
              />
            </div>
          </div>

          <input placeholder="Badge (e.g. Trending, Bespoke - optional)" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="input-field" />
          <div className="flex gap-unit-lg">
            <label className="flex items-center gap-2 font-body-md text-sm text-on-surface-variant">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
              Featured on homepage
            </label>
            <label className="flex items-center gap-2 font-body-md text-sm text-on-surface-variant">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active
            </label>
          </div>
          <button type="submit" disabled={saving} className="shiny-gold-gradient text-white py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Category'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
