import { useEffect, useState } from "react";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import Pagination from "../../components/common/Pagination";
import Modal from "../../components/common/Modal";
import { EmptyState } from "../../components/common/Bits";
import { useToast } from "../../context/ToastContext";
import { formatCurrency, formatDate } from "../../utils/format";

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-700",
  Approved: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
  Refunded: "bg-blue-100 text-blue-700",
  Returned: "bg-purple-100 text-purple-700",
};

export default function AdminReturns() {
  const { showToast } = useToast();
  const [returns, setReturns] = useState([]);
  const [meta, setMeta] = useState({ count: 0, page: 1, pages: 1 });
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [resolveForm, setResolveForm] = useState({
    status: "Approved",
    adminNote: "",
    refundAmount: "",
    restockItems: false,
  });
  const [resolving, setResolving] = useState(false);
  const [restocking, setRestocking] = useState(false);

  const fetchReturns = () => {
    setLoading(true);
    api
      .get("/returns", { params: { status: statusFilter, page, limit: 15 } })
      .then(({ data }) => {
        setReturns(data.returns);
        setMeta({ count: data.count, page: data.page, pages: data.pages });
      })
      .finally(() => setLoading(false));
  };

  useEffect(fetchReturns, [statusFilter, page]);

  const openResolve = (ret) => {
    setSelected(ret);
    const isReturned = ret.status === "Returned";
    setResolveForm({
      status: isReturned ? "Returned" : "Approved",
      adminNote: "",
      refundAmount: ret.order?.totalPrice || "",
      restockItems: false,
    });
  };

  const handleResolve = async (e) => {
    e.preventDefault();
    setResolving(true);
    try {
      const payload = {
        ...resolveForm,
        refundAmount: Number(resolveForm.refundAmount) || 0,
      };
      // If marking as Returned with restock, set the status so the backend handles it
      await api.put(`/returns/${selected._id}`, payload);
      showToast("Return updated and customer notified.", "success");

      // Auto-restock if requested and status is Returned
      if (resolveForm.restockItems && !selected.restocked) {
        try {
          await api.put(`/returns/${selected._id}/restock`);
          showToast("Items have been returned to store inventory.", "success");
        } catch (restockErr) {
          showToast(restockErr.message, "error");
        }
      }

      setSelected(null);
      fetchReturns();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setResolving(false);
    }
  };

  const handleRestock = async (ret) => {
    if (
      !window.confirm(
        `Restock all ${ret.items?.length || 0} item(s) back to store inventory?`,
      )
    )
      return;
    setRestocking(true);
    try {
      await api.put(`/returns/${ret._id}/restock`);
      showToast("Items restored to inventory successfully.", "success");
      fetchReturns();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setRestocking(false);
    }
  };

  return (
    <div>
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">
        Return Requests
      </h1>

      <div className="flex gap-unit-sm mb-unit-md flex-wrap">
        {["", "Pending", "Approved", "Rejected", "Refunded", "Returned"].map(
          (s) => (
            <button
              key={s}
              onClick={() => {
                setPage(1);
                setStatusFilter(s);
              }}
              className={`px-4 py-2 rounded-full font-label-sm text-label-sm border transition-colors ${statusFilter === s ? "shiny-gold-gradient text-white border-transparent" : "border-outline-variant text-on-surface-variant hover:border-primary"}`}
            >
              {s || "All"}
            </button>
          ),
        )}
      </div>

      {loading ? (
        <Spinner fullScreen />
      ) : returns.length === 0 ? (
        <EmptyState
          icon="assignment_return"
          title="No return requests"
          description="Return requests will appear here."
        />
      ) : (
        <div className="bg-white border border-outline-variant/40 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low">
                <tr>
                  {[
                    "Customer",
                    "Order",
                    "Items",
                    "Reason",
                    "Requested",
                    "Status",
                    "Restocked",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {returns.map((r) => (
                  <tr
                    key={r._id}
                    className="border-b border-outline-variant/20 hover:bg-surface-container-low/40"
                  >
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface min-w-0">
                      <div className="flex flex-col leading-tight">
                        <span className="truncate">{r.user?.name}</span>
                        <span className="opacity-60 text-xs truncate">
                          {r.user?.email}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-label-sm text-label-sm text-primary min-w-0">
                      <span className="truncate block">
                        {r.order?.orderNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant whitespace-nowrap">
                      {r.items?.length} item(s)
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant max-w-[160px] lg:max-w-[240px] truncate min-w-0">
                      {r.reason}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-label-sm text-[11px] px-2.5 py-1 rounded-full ${STATUS_COLORS[r.status] || "bg-gray-100 text-gray-600"}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {r.restocked ? (
                        <span className="font-label-sm text-[11px] px-2.5 py-1 rounded-full bg-green-100 text-green-700">
                          Yes
                        </span>
                      ) : r.status === "Returned" ? (
                        <button
                          onClick={() => handleRestock(r)}
                          disabled={restocking}
                          className="font-label-sm text-[11px] px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors disabled:opacity-60"
                        >
                          {restocking ? "..." : "Back to Store"}
                        </button>
                      ) : (
                        <span className="font-label-sm text-[11px] px-2.5 py-1 rounded-full bg-gray-100 text-gray-500">
                          —
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => openResolve(r)}
                        className="font-label-sm text-label-sm text-primary hover:underline"
                      >
                        {r.status === "Pending" ? "Review" : "Update"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination page={meta.page} pages={meta.pages} onPageChange={setPage} />

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={`Return — ${selected?.order?.orderNumber}`}
      >
        {selected && (
          <div className="flex flex-col gap-unit-md">
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
                Customer Reason
              </p>
              <p className="font-body-md text-sm text-on-surface bg-surface-container-low rounded-lg p-3">
                {selected.reason}
              </p>
            </div>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-2">
                Items
              </p>
              <div className="flex flex-col gap-1.5">
                {selected.items?.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-surface-container-low rounded-lg px-3 py-2"
                  >
                    <span className="font-body-md text-sm text-on-surface">
                      {item.name} × {item.quantity}
                    </span>
                    {item.restocked && (
                      <span className="font-label-sm text-[10px] px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                        Restocked
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Restock status banner */}
            {selected.restocked && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-unit-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-green-600 text-base">
                  check_circle
                </span>
                <span className="font-body-md text-sm text-green-800">
                  All items returned to store inventory on{" "}
                  {formatDate(selected.restockedAt)}.
                </span>
              </div>
            )}

            <form
              onSubmit={handleResolve}
              className="flex flex-col gap-unit-sm border-t border-outline-variant/30 pt-unit-md"
            >
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Resolution
                </span>
                <select
                  value={resolveForm.status}
                  onChange={(e) =>
                    setResolveForm((f) => ({ ...f, status: e.target.value }))
                  }
                  className="input-field"
                >
                  <option value="Approved">Approve Return</option>
                  <option value="Rejected">Reject Return</option>
                  <option value="Refunded">Mark as Refunded</option>
                  <option value="Returned">Mark as Returned</option>
                </select>
              </div>

              {(resolveForm.status === "Refunded" ||
                resolveForm.status === "Approved") && (
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Refund Amount (₹)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={resolveForm.refundAmount}
                    onChange={(e) =>
                      setResolveForm((f) => ({
                        ...f,
                        refundAmount: e.target.value,
                      }))
                    }
                    className="input-field"
                  />
                </div>
              )}

              {/* Return to Store / Restock toggle */}
              {resolveForm.status === "Returned" && !selected.restocked && (
                <label className="flex items-center gap-3 p-3 border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low/50 transition-colors">
                  <input
                    type="checkbox"
                    checked={resolveForm.restockItems}
                    onChange={(e) =>
                      setResolveForm((f) => ({
                        ...f,
                        restockItems: e.target.checked,
                      }))
                    }
                    className="accent-primary w-4 h-4"
                  />
                  <div className="flex-1">
                    <p className="font-label-sm text-label-sm text-on-surface">
                      Return items to store inventory
                    </p>
                    <p className="font-body-md text-xs text-on-surface-variant opacity-70">
                      Restocks {selected.items?.length || 0} item(s) so they can
                      be sold again.
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-lg">
                    inventory_2
                  </span>
                </label>
              )}

              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Note to Customer (optional)
                </span>
                <textarea
                  rows={2}
                  value={resolveForm.adminNote}
                  onChange={(e) =>
                    setResolveForm((f) => ({ ...f, adminNote: e.target.value }))
                  }
                  className="input-field resize-none"
                  placeholder="e.g. Refund will be processed in 5–7 business days."
                />
              </div>
              <button
                type="submit"
                disabled={resolving}
                className="shiny-gold-gradient text-white py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60"
              >
                {resolving
                  ? "Updating..."
                  : resolveForm.restockItems
                    ? "Save, Notify & Restock"
                    : "Save & Notify Customer"}
              </button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
