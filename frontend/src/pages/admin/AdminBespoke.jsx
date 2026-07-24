import { useEffect, useState } from "react";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import Pagination from "../../components/common/Pagination";
import Modal from "../../components/common/Modal";
import { EmptyState } from "../../components/common/Bits";
import { useToast } from "../../context/ToastContext";
import { formatDate } from "../../utils/format";

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-700",
  "Under Review": "bg-blue-100 text-blue-700",
  "Quote Sent": "bg-purple-100 text-purple-700",
  "Quote Accepted": "bg-green-100 text-green-700",
  "Quote Rejected": "bg-red-100 text-red-700",
  "In Production": "bg-orange-100 text-orange-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-gray-100 text-gray-600",
};

export default function AdminBespoke() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [meta, setMeta] = useState({ count: 0, page: 1, pages: 1 });
  const [statusFilter, setStatusFilter] = useState("");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    amount: "",
    notes: "",
    validUntilDays: 7,
    adminNotes: "",
  });
  const [statusForm, setStatusForm] = useState({ status: "", note: "" });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("quote"); // 'quote' | 'status'

  const fetchRequests = () => {
    setLoading(true);
    api
      .get("/bespoke", {
        params: { status: statusFilter, keyword, page, limit: 15 },
      })
      .then(({ data }) => {
        setRequests(data.requests);
        setMeta({ count: data.count, page: data.page, pages: data.pages });
      })
      .finally(() => setLoading(false));
  };

  useEffect(fetchRequests, [statusFilter, keyword, page]);

  const openRequest = (r) => {
    setSelected(r);
    setQuoteForm({
      amount: r.quote?.amount || "",
      notes: r.quote?.notes || "",
      validUntilDays: 7,
      adminNotes: r.adminNotes || "",
    });
    setStatusForm({ status: r.status, note: "" });
    setTab("quote");
  };

  const handleSendQuote = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/bespoke/${selected._id}/quote`, {
        ...quoteForm,
        amount: Number(quoteForm.amount),
      });
      setRequests((prev) =>
        prev.map((r) => (r._id === selected._id ? data.request : r)),
      );
      setSelected(data.request);
      showToast("Quote sent and customer notified by email.", "success");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(
        `/bespoke/${selected._id}/status`,
        statusForm,
      );
      setRequests((prev) =>
        prev.map((r) => (r._id === selected._id ? data.request : r)),
      );
      setSelected(data.request);
      showToast("Status updated.", "success");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">
        Bespoke Requests
      </h1>

      <div className="flex flex-wrap gap-unit-sm mb-unit-md">
        <input
          value={keyword}
          onChange={(e) => {
            setPage(1);
            setKeyword(e.target.value);
          }}
          placeholder="Search by request number, email..."
          className="input-field max-w-xs"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="input-field max-w-[200px]"
        >
          <option value="">All Statuses</option>
          {Object.keys(STATUS_COLORS).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner fullScreen />
      ) : requests.length === 0 ? (
        <EmptyState
          icon="draw"
          title="No bespoke requests"
          description="Customer commission requests will appear here."
        />
      ) : (
        <div className="bg-white border border-outline-variant/40 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low">
                <tr>
                  {[
                    "Request",
                    "Customer",
                    "Piece",
                    "Metal",
                    "Budget",
                    "Date",
                    "Status",
                    "",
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
                {requests.map((r) => (
                  <tr
                    key={r._id}
                    className="border-b border-outline-variant/20 hover:bg-surface-container-low/40"
                  >
                    <td className="py-3 px-4 font-label-sm text-label-sm text-primary min-w-0">
                      <span className="truncate block">{r.requestNumber}</span>
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface min-w-0">
                      <div className="flex flex-col leading-tight">
                        <span className="truncate">
                          {r.user?.name || r.guestName}
                        </span>
                        <span className="opacity-60 text-xs truncate">
                          {r.user?.email || r.guestEmail}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface">
                      {r.pieceType}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {r.metal}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {r.budgetMax > 0
                        ? `$${r.budgetMin}–$${r.budgetMax}`
                        : "Open"}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-label-sm text-[11px] px-2.5 py-1 rounded-full ${STATUS_COLORS[r.status] || "bg-gray-100"}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => openRequest(r)}
                        className="font-label-sm text-label-sm text-primary hover:underline"
                      >
                        Open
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
        title={`${selected?.requestNumber} — ${selected?.pieceType}`}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="flex flex-col gap-unit-md">
            <div className="grid grid-cols-2 gap-unit-sm text-sm">
              <div>
                <p className="font-label-sm text-xs text-on-surface-variant opacity-60">
                  Metal
                </p>
                <p>{selected.metal}</p>
              </div>
              <div>
                <p className="font-label-sm text-xs text-on-surface-variant opacity-60">
                  Occasion
                </p>
                <p>{selected.occasion || "—"}</p>
              </div>
              {selected.gemstones && (
                <div className="col-span-2">
                  <p className="font-label-sm text-xs text-on-surface-variant opacity-60">
                    Gemstones
                  </p>
                  <p>{selected.gemstones}</p>
                </div>
              )}
              <div className="col-span-2">
                <p className="font-label-sm text-xs text-on-surface-variant opacity-60">
                  Description
                </p>
                <p className="bg-surface-container-low rounded-lg p-2 mt-1">
                  {selected.description}
                </p>
              </div>
              {selected.budgetMax > 0 && (
                <div>
                  <p className="font-label-sm text-xs text-on-surface-variant opacity-60">
                    Budget
                  </p>
                  <p>
                    ${selected.budgetMin}–${selected.budgetMax}
                  </p>
                </div>
              )}
              {selected.deliveryDate && (
                <div>
                  <p className="font-label-sm text-xs text-on-surface-variant opacity-60">
                    Needed By
                  </p>
                  <p>{formatDate(selected.deliveryDate)}</p>
                </div>
              )}
            </div>

            {selected.referenceImages?.length > 0 && (
              <div>
                <p className="font-label-sm text-xs text-on-surface-variant opacity-60 mb-2">
                  Reference Images
                </p>
                <div className="flex gap-2 flex-wrap">
                  {selected.referenceImages.map((img, i) => (
                    <a key={i} href={img} target="_blank" rel="noreferrer">
                      <img
                        src={img}
                        alt=""
                        className="w-16 h-16 rounded-lg object-cover border border-outline-variant"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="flex gap-1 border-b border-outline-variant/30">
              {["quote", "status"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-4 py-2 font-label-md text-label-md capitalize border-b-2 transition-colors -mb-px ${tab === t ? "border-primary text-primary" : "border-transparent text-on-surface-variant"}`}
                >
                  {t === "quote" ? "Send Quote" : "Update Status"}
                </button>
              ))}
            </div>

            {tab === "quote" && (
              <form
                onSubmit={handleSendQuote}
                className="flex flex-col gap-unit-sm"
              >
                <div className="grid grid-cols-2 gap-unit-sm">
                  <div className="flex flex-col gap-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Quote Amount ($) *
                    </span>
                    <input
                      required
                      type="number"
                      min="1"
                      step="0.01"
                      value={quoteForm.amount}
                      onChange={(e) =>
                        setQuoteForm((f) => ({ ...f, amount: e.target.value }))
                      }
                      className="input-field"
                      placeholder="e.g. 350.00"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Valid For (days)
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={quoteForm.validUntilDays}
                      onChange={(e) =>
                        setQuoteForm((f) => ({
                          ...f,
                          validUntilDays: e.target.value,
                        }))
                      }
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Quote Notes (shown to customer)
                  </span>
                  <textarea
                    rows={2}
                    value={quoteForm.notes}
                    onChange={(e) =>
                      setQuoteForm((f) => ({ ...f, notes: e.target.value }))
                    }
                    className="input-field resize-none"
                    placeholder="e.g. Includes gold plating, pearl settings, and gift packaging."
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Internal Admin Notes
                  </span>
                  <textarea
                    rows={2}
                    value={quoteForm.adminNotes}
                    onChange={(e) =>
                      setQuoteForm((f) => ({
                        ...f,
                        adminNotes: e.target.value,
                      }))
                    }
                    className="input-field resize-none"
                    placeholder="Not shown to customer."
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="shiny-gold-gradient text-white py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60"
                >
                  {saving ? "Sending..." : "Send Quote to Customer"}
                </button>
              </form>
            )}

            {tab === "status" && (
              <form
                onSubmit={handleUpdateStatus}
                className="flex flex-col gap-unit-sm"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    New Status
                  </span>
                  <select
                    value={statusForm.status}
                    onChange={(e) =>
                      setStatusForm((f) => ({ ...f, status: e.target.value }))
                    }
                    className="input-field"
                  >
                    {Object.keys(STATUS_COLORS).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Note (optional)
                  </span>
                  <input
                    value={statusForm.note}
                    onChange={(e) =>
                      setStatusForm((f) => ({ ...f, note: e.target.value }))
                    }
                    className="input-field"
                    placeholder="Internal note for the timeline..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="shiny-gold-gradient text-white py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60"
                >
                  {saving ? "Updating..." : "Update Status"}
                </button>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
