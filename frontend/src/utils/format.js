export const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

export const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const formatDateTime = (date) =>
  new Date(date).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const truncate = (text = "", length = 80) =>
  text.length > length ? `${text.slice(0, length).trim()}...` : text;

// Strips internal UI-only keys (prefixed with `_`) and empty values before
// the filter object is sent as query params to the backend API.
export const buildApiParams = (filters = {}) => {
  const params = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (key.startsWith("_")) return;
    if (value === "" || value === undefined || value === null) return;
    params[key] = value;
  });
  return params;
};

export const statusColors = {
  Pending: "bg-yellow-100 text-yellow-700",
  Processing: "bg-blue-100 text-blue-700",
  Shipped: "bg-purple-100 text-purple-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
  "Return Requested": "bg-orange-100 text-orange-700",
  Returned: "bg-indigo-100 text-indigo-700",
};
