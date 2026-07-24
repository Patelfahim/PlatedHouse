import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Spinner from '../../components/common/Spinner';
import Modal from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../../components/common/Bits';
import { formatDate, formatCurrency } from '../../utils/format';

const statusColors = {
  Pending: 'bg-yellow-100 text-yellow-700',
  'Under Review': 'bg-blue-100 text-blue-700',
  'Quote Sent': 'bg-purple-100 text-purple-700',
  'Quote Accepted': 'bg-green-100 text-green-700',
  'Quote Rejected': 'bg-red-100 text-red-700',
  'In Production': 'bg-orange-100 text-orange-700',
  Completed: 'bg-green-100 text-green-700',
  Cancelled: 'bg-gray-100 text-gray-600',
};

export default function MyBespoke() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    api.get('/bespoke/my-requests').then(({ data }) => setRequests(data.requests)).finally(() => setLoading(false));
  }, []);

  const handleRespond = async (accept) => {
    setResponding(true);
    try {
      const { data } = await api.put(`/bespoke/${selected._id}/respond`, { accept });
      setRequests((prev) => prev.map((r) => (r._id === selected._id ? data.request : r)));
      setSelected(data.request);
      showToast(accept ? 'Quote accepted! Production will begin shortly.' : 'Quote declined.', accept ? 'success' : 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setResponding(false);
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
      <div className="flex items-center justify-between mb-unit-md">
        <h2 className="font-headline-md text-headline-md text-on-surface">My Bespoke Requests</h2>
        <Link to="/bespoke" className="shiny-gold-gradient text-white px-5 py-2 rounded-full font-label-sm text-label-sm">
          + New Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <EmptyState icon="draw" title="No bespoke requests yet"
          description="Commission a one-of-a-kind piece made just for you."
          action={<Link to="/bespoke" className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md">Start a Request</Link>} />
      ) : (
        <div className="flex flex-col gap-unit-sm">
          {requests.map((r) => (
            <button key={r._id} onClick={() => setSelected(r)}
              className="flex items-center justify-between border border-outline-variant/40 rounded-xl p-unit-md hover:shadow-sm transition-shadow text-left w-full">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-2xl">diamond</span>
                <div>
                  <p className="font-label-md text-label-md text-on-surface">{r.requestNumber}</p>
                  <p className="font-body-md text-xs text-on-surface-variant opacity-70">
                    {r.pieceType} · {r.metal} · {formatDate(r.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-unit-sm">
                {r.status === 'Quote Sent' && (
                  <span className="material-symbols-outlined text-primary text-base animate-pulse">notifications_active</span>
                )}
                <span className={`font-label-sm text-[11px] px-2.5 py-1 rounded-full ${statusColors[r.status] || 'bg-gray-100 text-gray-600'}`}>
                  {r.status}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Request ${selected?.requestNumber}`} maxWidth="max-w-2xl">
        {selected && (
          <div className="flex flex-col gap-unit-md">
            <div className="flex items-center gap-2">
              <span className={`font-label-sm text-label-sm px-3 py-1 rounded-full ${statusColors[selected.status] || 'bg-gray-100'}`}>{selected.status}</span>
            </div>

            <div className="grid grid-cols-2 gap-unit-sm text-sm">
              <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Piece Type</p><p className="font-body-md text-on-surface">{selected.pieceType}</p></div>
              <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Metal</p><p className="font-body-md text-on-surface">{selected.metal}</p></div>
              {selected.gemstones && <div className="col-span-2"><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Gemstones</p><p className="font-body-md text-on-surface">{selected.gemstones}</p></div>}
              {selected.occasion && <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Occasion</p><p className="font-body-md text-on-surface">{selected.occasion}</p></div>}
              {selected.budgetMax > 0 && <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Budget</p><p className="font-body-md text-on-surface">${selected.budgetMin}–${selected.budgetMax}</p></div>}
            </div>

            <div><p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">Description</p><p className="font-body-md text-sm text-on-surface">{selected.description}</p></div>

            {selected.referenceImages?.length > 0 && (
              <div>
                <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-2">Reference Images</p>
                <div className="flex gap-2 flex-wrap">
                  {selected.referenceImages.map((img, i) => (
                    <a key={i} href={img} target="_blank" rel="noreferrer">
                      <img src={img} alt="" className="w-20 h-20 rounded-lg object-cover border border-outline-variant" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Quote card */}
            {selected.quote?.amount > 0 && (
              <div className="bg-primary-container/10 border border-primary/20 rounded-xl p-unit-md">
                <h4 className="font-headline-md text-headline-md text-primary mb-unit-sm">Your Quote</h4>
                <p className="font-display-lg-mobile text-3xl text-on-surface mb-1">{formatCurrency(selected.quote.amount)}</p>
                {selected.quote.notes && <p className="font-body-md text-sm text-on-surface-variant mb-2">{selected.quote.notes}</p>}
                {selected.quote.validUntil && (
                  <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">
                    Valid until: {formatDate(selected.quote.validUntil)}
                  </p>
                )}
                {selected.status === 'Quote Sent' && (
                  <div className="flex gap-unit-sm mt-unit-md">
                    <button onClick={() => handleRespond(true)} disabled={responding}
                      className="flex-1 shiny-gold-gradient text-white py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60">
                      {responding ? '...' : 'Accept Quote'}
                    </button>
                    <button onClick={() => handleRespond(false)} disabled={responding}
                      className="flex-1 border border-error text-error py-2.5 rounded-full font-label-md text-label-md hover:bg-error/5 disabled:opacity-60">
                      Decline
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Status history */}
            <div>
              <p className="font-label-md text-label-md text-on-surface mb-unit-sm">Timeline</p>
              <div className="flex flex-col gap-2">
                {selected.statusHistory?.slice().reverse().map((h, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span className="material-symbols-outlined text-primary text-sm mt-0.5">fiber_manual_record</span>
                    <div>
                      <p className="font-body-md text-on-surface">{h.status} {h.note && `— ${h.note}`}</p>
                      <p className="font-body-md text-xs text-on-surface-variant opacity-60">{formatDate(h.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
