import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import Pagination from "../../components/common/Pagination";
import { EmptyState } from "../../components/common/Bits";
import { useToast } from "../../context/ToastContext";
import { formatCurrency } from "../../utils/format";

export default function AdminProducts() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ count: 0, page: 1, pages: 1 });
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchProducts = () => {
    setLoading(true);
    api
      .get("/products/admin/all", { params: { keyword, page, limit: 12 } })
      .then(({ data }) => {
        setProducts(data.products);
        setMeta({ count: data.count, page: data.page, pages: data.pages });
      })
      .finally(() => setLoading(false));
  };

  useEffect(fetchProducts, [keyword, page]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`))
      return;
    try {
      await api.delete(`/products/${product._id}`);
      showToast("Product deleted.", "success");
      fetchProducts();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-unit-sm mb-unit-lg">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            Inventory
          </h1>
          <p className="font-body-md text-sm text-on-surface-variant">
            {meta.count} products total
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="shiny-gold-gradient text-white px-5 py-2.5 rounded-full font-label-md text-label-md flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Add Product
        </Link>
      </div>

      <input
        value={keyword}
        onChange={(e) => {
          setPage(1);
          setKeyword(e.target.value);
        }}
        placeholder="Search products..."
        className="input-field max-w-sm mb-unit-md"
      />

      {loading ? (
        <Spinner fullScreen />
      ) : products.length === 0 ? (
        <EmptyState
          icon="diamond"
          title="No products found"
          description="Try a different search or add your first product."
        />
      ) : (
        <div className="bg-white border border-outline-variant/40 rounded-xl ">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low">
                <tr>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Product
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Category
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Price
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Stock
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
                {products.map((p) => (
                  <tr
                    key={p._id}
                    className="border-b border-outline-variant/20 hover:bg-surface-container-low/40"
                  >
                    <td className="py-3 px-4 min-w-0">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                        />
                        <span className="font-body-md text-sm text-on-surface truncate">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {p.category?.name}
                    </td>
                    <td className="py-3 px-4 font-label-sm text-label-sm text-on-surface">
                      {formatCurrency(p.price)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-label-sm text-sm ${p.stock <= 5 ? "text-error font-medium" : "text-on-surface-variant"}`}
                      >
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-label-sm text-[11px] px-2.5 py-1 rounded-full ${p.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                      >
                        {p.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/admin/products/${p._id}/edit`}
                        className="text-primary hover:underline font-label-sm text-label-sm mr-3"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(p)}
                        className="text-error hover:underline font-label-sm text-label-sm"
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

      <Pagination page={meta.page} pages={meta.pages} onPageChange={setPage} />
    </div>
  );
}
