import { useEffect, useState } from "react";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import Pagination from "../../components/common/Pagination";
import Modal from "../../components/common/Modal";
import { EmptyState } from "../../components/common/Bits";
import { useToast } from "../../context/ToastContext";
import { formatCurrency, formatDate } from "../../utils/format";

export default function AdminCustomers() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState({ count: 0, page: 1, pages: 1 });
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    setLoading(true);
    api
      .get("/users", { params: { keyword, page, limit: 15 } })
      .then(({ data }) => {
        setCustomers(data.users);
        setMeta({ count: data.count, page: data.page, pages: data.pages });
      })
      .finally(() => setLoading(false));
  }, [keyword, page]);

  const openCustomer = async (customer) => {
    setSelected(customer);
    const { data } = await api.get(`/users/${customer._id}`);
    setOrders(data.orders);
  };

  const toggleActive = async (customer) => {
    try {
      await api.put(`/users/${customer._id}`, { isActive: !customer.isActive });
      setCustomers((prev) =>
        prev.map((c) =>
          c._id === customer._id ? { ...c, isActive: !c.isActive } : c,
        ),
      );
      showToast(
        `Customer ${customer.isActive ? "deactivated" : "activated"}.`,
        "success",
      );
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div>
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">
        Customers
      </h1>

      <input
        value={keyword}
        onChange={(e) => {
          setPage(1);
          setKeyword(e.target.value);
        }}
        placeholder="Search by name or email..."
        className="input-field max-w-sm mb-unit-md"
      />

      {loading ? (
        <Spinner fullScreen />
      ) : customers.length === 0 ? (
        <EmptyState icon="groups" title="No customers found" />
      ) : (
        <div className="bg-white border border-outline-variant/40 rounded-xl ">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low">
                <tr>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Customer
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Joined
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Orders
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Total Spent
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
                {customers.map((c) => (
                  <tr
                    key={c._id}
                    className="border-b border-outline-variant/20  hover:bg-surface-container-low/40"
                  >
                    <td className="py-3 px-4 min-w-0">
                      <button
                        onClick={() => openCustomer(c)}
                        className="font-body-md text-sm text-on-surface hover:text-primary text-left w-full"
                      >
                        <div className="flex flex-col leading-tight">
                          <span className="truncate">{c.name}</span>
                          <span className="text-xs text-on-surface-variant opacity-70 truncate">
                            {c.email}
                          </span>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {c.orderCount}
                    </td>
                    <td className="py-3 px-4 font-label-sm text-label-sm text-on-surface">
                      {formatCurrency(c.totalSpent)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-label-sm text-[11px] px-2.5 py-1 rounded-full ${c.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {c.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => toggleActive(c)}
                        className="font-label-sm text-label-sm text-primary hover:underline"
                      >
                        {c.isActive ? "Deactivate" : "Activate"}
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
        title={selected?.name}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div>
            <p className="font-body-md text-sm text-on-surface-variant mb-unit-md">
              {selected.email} · {selected.phone || "No phone on file"}
            </p>
            <h4 className="font-label-md text-label-md text-on-surface mb-unit-sm">
              Order History
            </h4>
            {orders.length === 0 ? (
              <p className="font-body-md text-sm text-on-surface-variant opacity-70">
                No orders yet.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {orders.map((o) => (
                  <div
                    key={o._id}
                    className="flex justify-between text-sm border-b border-outline-variant/20 pb-2"
                  >
                    <span className="text-on-surface-variant">
                      {o.orderNumber} · {formatDate(o.createdAt)}
                    </span>
                    <span className="text-on-surface font-label-sm">
                      {formatCurrency(o.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
