import { useEffect, useState } from "react";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import Modal from "../../components/common/Modal";
import { EmptyState } from "../../components/common/Bits";
import { useToast } from "../../context/ToastContext";
import { formatDate } from "../../utils/format";

const emptyForm = {
  code: "",
  description: "",
  type: "percentage",
  value: "",
  minOrderValue: 0,
  maxDiscount: 0,
  usageLimit: 0,
  expiresAt: "",
  isActive: true,
};

export default function AdminCoupons() {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = () => {
    setLoading(true);
    api
      .get("/coupons")
      .then(({ data }) => setCoupons(data.coupons))
      .finally(() => setLoading(false));
  };

  useEffect(fetchCoupons, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (coupon) => {
    setForm({
      ...emptyForm,
      ...coupon,
      expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : "",
    });
    setEditingId(coupon._id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        value: Number(form.value),
        minOrderValue: Number(form.minOrderValue),
        maxDiscount: Number(form.maxDiscount),
        usageLimit: Number(form.usageLimit),
      };
      if (editingId) {
        await api.put(`/coupons/${editingId}`, payload);
        showToast("Coupon updated.", "success");
      } else {
        await api.post("/coupons", payload);
        showToast("Coupon created.", "success");
      }
      setModalOpen(false);
      fetchCoupons();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (coupon) => {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;
    try {
      await api.delete(`/coupons/${coupon._id}`);
      showToast("Coupon deleted.", "success");
      fetchCoupons();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-unit-lg">
        <h1 className="font-headline-lg text-headline-lg text-on-surface">
          Coupons
        </h1>
        <button
          onClick={openCreate}
          className="shiny-gold-gradient text-white px-5 py-2.5 rounded-full font-label-md text-label-md"
        >
          + Add Coupon
        </button>
      </div>

      {loading ? (
        <Spinner fullScreen />
      ) : coupons.length === 0 ? (
        <EmptyState
          icon="sell"
          title="No coupons yet"
          description="Create discount codes to drive sales."
        />
      ) : (
        <div className="bg-white border border-outline-variant/40 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low">
                <tr>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Code
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Discount
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Min Order
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Used
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Expires
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Status
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr
                    key={c._id}
                    className="border-b border-outline-variant/20 hover:bg-surface-container-low/40"
                  >
                    <td className="py-3 px-4 font-label-sm text-label-sm text-primary min-w-0">
                      <span className="truncate block">{c.code}</span>
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant whitespace-nowrap">
                      {c.type === "percentage" ? `${c.value}%` : `$${c.value}`}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      ${c.minOrderValue}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {c.usedCount}
                      {c.usageLimit > 0 ? ` / ${c.usageLimit}` : ""}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {c.expiresAt ? formatDate(c.expiresAt) : "Never"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-label-sm text-[11px] px-2.5 py-1 rounded-full ${c.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                      >
                        {c.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => openEdit(c)}
                        className="font-label-sm text-label-sm text-primary hover:underline mr-3"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(c)}
                        className="font-label-sm text-label-sm text-error hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Coupon" : "Add Coupon"}
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-unit-sm">
          <input
            required
            placeholder="CODE"
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
            className="input-field col-span-2"
          />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field col-span-2"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="input-field"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount ($)</option>
          </select>
          <input
            required
            type="number"
            min="0"
            placeholder="Value"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            min="0"
            placeholder="Min Order Value"
            value={form.minOrderValue}
            onChange={(e) =>
              setForm({ ...form, minOrderValue: e.target.value })
            }
            className="input-field"
          />
          <input
            type="number"
            min="0"
            placeholder="Max Discount (0 = no cap)"
            value={form.maxDiscount}
            onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            min="0"
            placeholder="Usage Limit (0 = unlimited)"
            value={form.usageLimit}
            onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
            className="input-field"
          />
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            className="input-field"
          />
          <label className="flex items-center gap-2 font-body-md text-sm text-on-surface-variant col-span-2">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active
          </label>
          <button
            type="submit"
            disabled={saving}
            className="col-span-2 shiny-gold-gradient text-white py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Coupon"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
