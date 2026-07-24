import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import Spinner from '../../components/common/Spinner';
import { useToast } from '../../context/ToastContext';

const MATERIALS = [
  'Gold Plated',
  'Rose Gold Plated',
  'Silver Plated',
  'Platinum Plated',
  'Kundan',
  'Pearl',
  'Oxidized Silver',
  'Crystal',
  'Other',
];

const TAG_OPTIONS = ['New Arrival', 'Trending', 'Bespoke', 'Limited'];

const emptyForm = {
  name: '',
  description: '',
  shortDescription: '',
  category: '',
  price: '',
  compareAtPrice: '',
  material: 'Gold Plated',
  collectionTag: '',
  tags: [],
  sizeOptions: '',
  stock: '',
  weight: '',
  careInstructions: '',
  isFeatured: false,
  isActive: true,
  images: [],
  flashSale: { isActive: false, salePrice: '', endsAt: '' },
  variants: [],
};

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get('/categories?all=true').then(({ data }) => setCategories(data.categories));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/products/${id}`).then(({ data }) => {
      const p = data.product;
      setForm({
        ...emptyForm,
        ...p,
        category: p.category?._id || '',
        sizeOptions: (p.sizeOptions || []).join(', '),
        flashSale: {
          isActive: p.flashSale?.isActive || false,
          salePrice: p.flashSale?.salePrice || '',
          endsAt: p.flashSale?.endsAt ? p.flashSale.endsAt.slice(0, 16) : '',
        },
        variants: p.variants || [],
      });
      setLoading(false);
    });
  }, [id, isEdit]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('images', file));
      const { data } = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, images: [...f.images, ...data.urls] }));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = (url) => {
    if (url.trim()) setForm((f) => ({ ...f, images: [...f.images, url.trim()] }));
  };

  const removeImage = (idx) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  };

  const makePrimary = (idx) => {
    setForm((f) => {
      if (idx === 0) return f;
      const images = [...f.images];
      const [chosen] = images.splice(idx, 1);
      images.unshift(chosen);
      return { ...f, images };
    });
  };

  const toggleTag = (tag) => {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));
  };

  const addVariant = () => setForm((f) => ({ ...f, variants: [...f.variants, { label: '', stock: 0, priceOffset: 0, sku: '' }] }));
  const removeVariant = (idx) => setForm((f) => ({ ...f, variants: f.variants.filter((_, i) => i !== idx) }));
  const updateVariant = (idx, key, val) => setForm((f) => ({
    ...f,
    variants: f.variants.map((v, i) => i === idx ? { ...v, [key]: val } : v),
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        compareAtPrice: Number(form.compareAtPrice) || 0,
        stock: Number(form.stock),
        sizeOptions: form.sizeOptions
          ? form.sizeOptions.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        flashSale: {
          isActive: form.flashSale.isActive,
          salePrice: Number(form.flashSale.salePrice) || 0,
          endsAt: form.flashSale.endsAt ? new Date(form.flashSale.endsAt) : null,
        },
        variants: form.variants.map((v) => ({
          ...v,
          stock: Number(v.stock) || 0,
          priceOffset: Number(v.priceOffset) || 0,
        })),
      };
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Product updated.', 'success');
      } else {
        await api.post('/products', payload);
        showToast('Product created.', 'success');
      }
      navigate('/admin/products');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="max-w-3xl">
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">
        {isEdit ? 'Edit Product' : 'Add New Product'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg flex flex-col gap-unit-md">
        <Field label="Product Name">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
        </Field>

        <Field label="Short Description (shown on product cards)">
          <input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="input-field" />
        </Field>

        <Field label="Full Description">
          <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" />
        </Field>

        <div className="grid grid-cols-2 gap-unit-sm">
          <Field label="Category">
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Material">
            <select value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="input-field">
              {MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-unit-sm">
          <Field label="Price ($)">
            <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
          </Field>
          <Field label="Compare-At Price ($)">
            <input type="number" min="0" step="0.01" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} className="input-field" />
          </Field>
          <Field label="Stock (units)">
            <input required type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-unit-sm">
          <Field label="Collection Tag (e.g. Premium Collection)">
            <input value={form.collectionTag} onChange={(e) => setForm({ ...form, collectionTag: e.target.value })} className="input-field" />
          </Field>
          <Field label="Size Options (comma-separated, optional)">
            <input value={form.sizeOptions} onChange={(e) => setForm({ ...form, sizeOptions: e.target.value })} placeholder="e.g. 5, 6, 7, 8" className="input-field" />
          </Field>
        </div>

        <Field label="Tags">
          <div className="flex gap-2 flex-wrap">
            {TAG_OPTIONS.map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm border transition-colors ${
                  form.tags.includes(tag) ? 'bg-primary text-white border-primary' : 'border-outline-variant text-on-surface-variant'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Product Images">
          <p className="font-body-md text-xs text-on-surface-variant opacity-70 mb-1">
            Add as many images as you like (up to 6 per upload). The first image is used as the cover
            photo shown on product cards - hover any other image and click "Set as cover" to change it.
          </p>
          <div className="flex flex-wrap gap-unit-sm mb-unit-sm">
            {form.images.map((img, idx) => (
              <div key={idx} className="group relative w-20 h-20 rounded-lg overflow-hidden border border-outline-variant">
                <img src={img} alt="" className="w-full h-full object-cover" />
                {idx === 0 && (
                  <span className="absolute bottom-0 left-0 right-0 bg-primary/90 text-white text-[9px] text-center font-label-sm py-0.5">
                    Cover
                  </span>
                )}
                {idx !== 0 && (
                  <button
                    type="button"
                    onClick={() => makePrimary(idx)}
                    className="absolute bottom-0 left-0 right-0 bg-on-surface/70 text-white text-[9px] text-center font-label-sm py-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Set as cover
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-0.5 right-0.5 bg-white/90 rounded-full w-5 h-5 flex items-center justify-center text-error text-xs"
                  aria-label="Remove image"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          {form.images.length > 0 && (
            <p className="font-body-md text-xs text-on-surface-variant opacity-60 mb-unit-sm">
              {form.images.length} image{form.images.length !== 1 ? 's' : ''} added
            </p>
          )}
          <div className="flex items-center gap-unit-sm flex-wrap">
            <label className="cursor-pointer border border-dashed border-outline-variant rounded-lg px-4 py-2 font-label-sm text-label-sm text-on-surface-variant hover:border-primary hover:text-primary">
              {uploading ? 'Uploading...' : 'Upload Images'}
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
            </label>
            <span className="font-body-md text-xs text-on-surface-variant opacity-60">or</span>
            <input
              placeholder="Paste an image URL and press Enter"
              className="input-field flex-1 min-w-[200px]"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addImageUrl(e.target.value);
                  e.target.value = '';
                }
              }}
            />
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-unit-sm">
          <Field label="Weight">
            <input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} placeholder="e.g. 15g (approx.)" className="input-field" />
          </Field>
          <Field label="Care Instructions">
            <input value={form.careInstructions} onChange={(e) => setForm({ ...form, careInstructions: e.target.value })} className="input-field" />
          </Field>
        </div>

        {/* Flash Sale - Feature 3 */}
        <div className="border border-outline-variant/40 rounded-xl p-unit-md">
          <div className="flex items-center justify-between mb-unit-sm">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-error text-xl">local_fire_department</span>
              <span className="font-label-md text-label-md text-on-surface">Flash Sale</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Enable</span>
              <input type="checkbox" checked={form.flashSale.isActive}
                onChange={(e) => setForm({ ...form, flashSale: { ...form.flashSale, isActive: e.target.checked } })} />
            </label>
          </div>
          {form.flashSale.isActive && (
            <div className="grid grid-cols-2 gap-unit-sm">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Sale Price ($)</span>
                <input type="number" min="0" step="0.01" value={form.flashSale.salePrice}
                  onChange={(e) => setForm({ ...form, flashSale: { ...form.flashSale, salePrice: e.target.value } })}
                  className="input-field" placeholder="e.g. 199.00" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Sale Ends At</span>
                <input type="datetime-local" value={form.flashSale.endsAt}
                  onChange={(e) => setForm({ ...form, flashSale: { ...form.flashSale, endsAt: e.target.value } })}
                  className="input-field" />
              </div>
            </div>
          )}
        </div>

        {/* Variants - Feature 2 */}
        <div className="border border-outline-variant/40 rounded-xl p-unit-md">
          <div className="flex items-center justify-between mb-unit-sm">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-xl">tune</span>
              <span className="font-label-md text-label-md text-on-surface">Product Variants</span>
              <span className="font-label-sm text-[10px] text-on-surface-variant opacity-60">(optional — for size/color/style options with individual stock)</span>
            </div>
            <button type="button" onClick={addVariant}
              className="font-label-sm text-label-sm text-primary hover:underline flex items-center gap-1">
              <span className="material-symbols-outlined text-base">add</span> Add Variant
            </button>
          </div>
          {form.variants.length === 0 ? (
            <p className="font-body-md text-xs text-on-surface-variant opacity-60">No variants added. Add variants to track stock per option (e.g. Gold/Size-6, Silver/Size-7).</p>
          ) : (
            <div className="flex flex-col gap-unit-sm">
              <div className="grid grid-cols-4 gap-1 font-label-sm text-[10px] text-on-surface-variant opacity-60 uppercase px-1">
                <span>Label</span><span>Stock</span><span>Price Offset ($)</span><span>SKU</span>
              </div>
              {form.variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-unit-sm items-center">
                  <input placeholder="e.g. Gold/Size-6" value={v.label} onChange={(e) => updateVariant(idx, 'label', e.target.value)} className="input-field text-sm" />
                  <input type="number" min="0" value={v.stock} onChange={(e) => updateVariant(idx, 'stock', e.target.value)} className="input-field text-sm" />
                  <input type="number" step="0.01" value={v.priceOffset} onChange={(e) => updateVariant(idx, 'priceOffset', e.target.value)} className="input-field text-sm" />
                  <div className="flex gap-1">
                    <input placeholder="SKU" value={v.sku} onChange={(e) => updateVariant(idx, 'sku', e.target.value)} className="input-field text-sm flex-1" />
                    <button type="button" onClick={() => removeVariant(idx)} className="text-error flex-shrink-0 hover:opacity-70">
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-unit-lg">
          <label className="flex items-center gap-2 font-body-md text-sm text-on-surface-variant">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
            Feature on homepage
          </label>
          <label className="flex items-center gap-2 font-body-md text-sm text-on-surface-variant">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Active (visible in store)
          </label>
        </div>

        <div className="flex gap-unit-sm pt-unit-sm border-t border-outline-variant/30">
          <button type="submit" disabled={saving} className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md disabled:opacity-60">
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" onClick={() => navigate('/admin/products')} className="px-7 py-3 rounded-full font-label-md text-label-md text-on-surface-variant">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-label-sm text-label-sm text-on-surface-variant">{label}</span>
      {children}
    </div>
  );
}
