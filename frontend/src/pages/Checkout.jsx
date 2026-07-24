import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatCurrency } from "../utils/format";

const emptyAddress = {
  label: "Home",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

// Razorpay's checkout.js is included as a <script> tag in index.html. This
// helper guards against the (rare) case it hasn't finished loading yet by
// injecting it on demand and waiting for it to be ready.
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector(
      'script[src*="checkout.razorpay.com"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function Checkout() {
  const { user, refreshUser } = useAuth();
  const {
    items,
    itemsPrice,
    shippingPrice,
    taxPrice,
    discount,
    totalPrice,
    coupon,
    clearCart,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0);
  const [newAddress, setNewAddress] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [placing, setPlacing] = useState(false);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [loyaltyBalance, setLoyaltyBalance] = useState(0);
  const [loyaltyDiscount, setLoyaltyDiscount] = useState(0);
  const [applyingLoyalty, setApplyingLoyalty] = useState(false);

  useEffect(() => {
    if (user) {
      api
        .get("/loyalty/balance")
        .then(({ data }) => setLoyaltyBalance(data.points))
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    setAddresses(user?.addresses || []);
    const def =
      user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
    if (def) {
      setSelectedAddressId(def._id);
      setShowNewAddress(false);
    }
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl text-center">
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-unit-md">
          Your bag is empty - add something beautiful before checking out.
        </p>
        <Link
          to="/shop"
          className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md"
        >
          Shop Now
        </Link>
      </div>
    );
  }

  const handleAddressSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/users/addresses", newAddress);
      setAddresses(data.addresses);
      const saved = data.addresses[data.addresses.length - 1];
      setSelectedAddressId(saved._id);
      setShowNewAddress(false);
      await refreshUser();
      showToast("Address saved.", "success");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const getShippingAddress = () => {
    if (showNewAddress) return newAddress;
    return addresses.find((a) => a._id === selectedAddressId);
  };

  const handleApplyLoyalty = async (pts) => {
    const pointsNum = Math.min(parseInt(pts) || 0, loyaltyBalance);
    setLoyaltyPoints(pointsNum);
    if (pointsNum === 0) {
      setLoyaltyDiscount(0);
      return;
    }
    setApplyingLoyalty(true);
    try {
      const { data } = await api.post("/loyalty/redeem", {
        pointsToRedeem: pointsNum,
        orderTotal: totalPrice,
      });
      setLoyaltyDiscount(data.discount);
    } catch {
      setLoyaltyDiscount(0);
    } finally {
      setApplyingLoyalty(false);
    }
  };

  const handlePlaceOrder = async () => {
    const shippingAddress = getShippingAddress();
    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.line1
    ) {
      showToast("Please provide a complete shipping address.", "error");
      return;
    }

    setPlacing(true);

    let order;
    try {
      const { data } = await api.post("/orders", {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          size: i.size,
        })),
        shippingAddress,
        paymentMethod,
        couponCode: coupon?.code,
        loyaltyPointsToRedeem: loyaltyPoints,
      });
      order = data.order;
    } catch (err) {
      showToast(err.message, "error");
      setPlacing(false);
      return;
    }

    if (paymentMethod === "COD") {
      clearCart();
      navigate(`/order-success/${order._id}`);
      return;
    }

    // Online payment - open Razorpay's secure checkout widget (cards, UPI, netbanking, wallets)
    try {
      const scriptReady = await loadRazorpayScript();
      if (!scriptReady) {
        showToast(
          "Could not load the payment gateway. Please check your connection and try again.",
          "error",
        );
        setPlacing(false);
        return;
      }

      const { data: rp } = await api.post("/payments/create-order", {
        orderId: order._id,
      });

      const razorpay = new window.Razorpay({
        key: rp.keyId,
        amount: rp.amount,
        currency: rp.currency,
        order_id: rp.razorpayOrderId,
        name: "Plated House",
        description: `Order ${rp.orderNumber}`,
        prefill: { name: rp.name, email: rp.email, contact: rp.contact },
        notes: { orderId: order._id },
        theme: { color: "#735c00" },
        handler: async (response) => {
          try {
            await api.post("/payments/verify", {
              orderId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCart();
            navigate(`/order-success/${order._id}`);
          } catch (err) {
            showToast(err.message, "error");
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: async () => {
            // The shopper closed the payment widget without paying - release the
            // reserved stock rather than leaving the order stuck as unpaid.
            try {
              await api.put(`/orders/${order._id}/cancel`, {
                reason: "Payment window closed by customer.",
              });
            } catch {
              /* no-op */
            }
            showToast(
              "Payment was not completed. Your order was not placed.",
              "info",
            );
            setPlacing(false);
          },
        },
      });

      razorpay.on("payment.failed", () => {
        showToast(
          "Payment failed. Please try again, or choose Cash on Delivery.",
          "error",
        );
        setPlacing(false);
      });

      razorpay.open();
    } catch (err) {
      showToast(err.message, "error");
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        <div className="lg:col-span-2 flex flex-col gap-unit-lg">
          {/* Shipping address */}
          <section className="bg-white border border-outline-variant/40 rounded-xl p-unit-md">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-unit-md">
              Shipping Address
            </h2>

            {addresses.length > 0 && !showNewAddress && (
              <div className="flex flex-col gap-2 mb-unit-md">
                {addresses.map((addr) => (
                  <label
                    key={addr._id}
                    className={`flex items-start gap-3 border rounded-lg p-3 cursor-pointer transition-colors ${
                      selectedAddressId === addr._id
                        ? "border-primary bg-primary-container/10"
                        : "border-outline-variant"
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === addr._id}
                      onChange={() => setSelectedAddressId(addr._id)}
                      className="mt-1"
                    />
                    <span className="font-body-md text-sm text-on-surface-variant">
                      <strong className="text-on-surface">
                        {addr.label} - {addr.fullName}
                      </strong>
                      <br />
                      {addr.line1}, {addr.line2 && `${addr.line2}, `}
                      {addr.city}, {addr.state} {addr.postalCode},{" "}
                      {addr.country}
                      <br />
                      {addr.phone}
                    </span>
                  </label>
                ))}
                <button
                  onClick={() => setShowNewAddress(true)}
                  className="self-start font-label-sm text-label-sm text-primary hover:underline mt-1"
                >
                  + Use a new address
                </button>
              </div>
            )}

            {showNewAddress && (
              <form
                onSubmit={handleAddressSave}
                className="grid grid-cols-1 sm:grid-cols-2 gap-unit-sm"
              >
                <input
                  required
                  placeholder="Full Name"
                  value={newAddress.fullName}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, fullName: e.target.value })
                  }
                  className="input-field sm:col-span-2"
                />
                <input
                  required
                  placeholder="Phone Number"
                  value={newAddress.phone}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, phone: e.target.value })
                  }
                  className="input-field sm:col-span-2"
                />
                <input
                  required
                  placeholder="Address Line 1"
                  value={newAddress.line1}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, line1: e.target.value })
                  }
                  className="input-field sm:col-span-2"
                />
                <input
                  placeholder="Address Line 2 (optional)"
                  value={newAddress.line2}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, line2: e.target.value })
                  }
                  className="input-field sm:col-span-2"
                />
                <input
                  required
                  placeholder="City"
                  value={newAddress.city}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, city: e.target.value })
                  }
                  className="input-field"
                />
                <input
                  required
                  placeholder="State / Province"
                  value={newAddress.state}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, state: e.target.value })
                  }
                  className="input-field"
                />
                <input
                  required
                  placeholder="Postal Code"
                  value={newAddress.postalCode}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, postalCode: e.target.value })
                  }
                  className="input-field"
                />
                <input
                  required
                  placeholder="Country"
                  value={newAddress.country}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, country: e.target.value })
                  }
                  className="input-field"
                />
                <div className="sm:col-span-2 flex gap-2 mt-1">
                  <button
                    type="submit"
                    className="shiny-gold-gradient text-white px-5 py-2.5 rounded-full font-label-md text-label-md"
                  >
                    Save Address
                  </button>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowNewAddress(false)}
                      className="text-on-surface-variant font-label-md text-label-md px-3"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
          </section>

          {/* Loyalty Points - Feature 6 */}
          {user && loyaltyBalance > 0 && (
            <section className="bg-white border border-outline-variant/40 rounded-xl p-unit-md">
              <div className="flex items-center gap-2 mb-unit-md">
                <span className="material-symbols-outlined text-primary">
                  stars
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Loyalty Points
                </h2>
                <span className="font-label-sm text-label-sm bg-primary-container/20 text-primary px-2 py-0.5 rounded-full ml-auto">
                  {loyaltyBalance} pts available
                </span>
              </div>
              {loyaltyBalance < 100 ? (
                <p className="font-body-md text-sm text-on-surface-variant opacity-70">
                  You need at least 100 points to redeem. Keep shopping to earn
                  more!
                </p>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="100"
                    max={loyaltyBalance}
                    value={loyaltyPoints}
                    onChange={(e) => handleApplyLoyalty(e.target.value)}
                    placeholder="Points to redeem (min 100)"
                    className="input-field max-w-[180px]"
                  />
                  <span className="font-body-md text-sm text-on-surface-variant">
                    ={" "}
                    {new Intl.NumberFormat("en-IN", {
                      style: "currency",
                      currency: "INR",
                      minimumFractionDigits: 2,
                    }).format(loyaltyDiscount)}{" "}
                    off
                  </span>
                  {loyaltyPoints > 0 && (
                    <button
                      onClick={() => {
                        setLoyaltyPoints(0);
                        setLoyaltyDiscount(0);
                      }}
                      className="text-error font-label-sm text-label-sm hover:underline ml-auto"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}
              {applyingLoyalty && (
                <p className="font-label-sm text-xs text-on-surface-variant opacity-60 mt-1">
                  Calculating...
                </p>
              )}
            </section>
          )}

          {/* Payment method */}
          <section className="bg-white border border-outline-variant/40 rounded-xl p-unit-md">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-unit-md">
              Payment Method
            </h2>
            <div className="flex flex-col gap-2">
              <label
                className={`flex items-center gap-3 border rounded-lg p-3 cursor-pointer transition-colors ${
                  paymentMethod === "COD"
                    ? "border-primary bg-primary-container/10"
                    : "border-outline-variant"
                }`}
              >
                <input
                  type="radio"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />
                <span className="material-symbols-outlined text-primary">
                  payments
                </span>
                <span className="font-body-md text-sm text-on-surface">
                  <strong className="text-on-surface">Cash on Delivery</strong>{" "}
                  - Pay when your order arrives
                </span>
              </label>
              <label
                className={`flex items-center gap-3 border rounded-lg p-3 cursor-pointer transition-colors ${
                  paymentMethod === "Online"
                    ? "border-primary bg-primary-container/10"
                    : "border-outline-variant"
                }`}
              >
                <input
                  type="radio"
                  checked={paymentMethod === "Online"}
                  onChange={() => setPaymentMethod("Online")}
                />
                <span className="material-symbols-outlined text-primary">
                  credit_card
                </span>
                <span className="font-body-md text-sm text-on-surface">
                  <strong className="text-on-surface">Pay Online</strong> -
                  Card, UPI, netbanking &amp; wallets via Razorpay
                </span>
              </label>
            </div>
            {paymentMethod === "Online" && (
              <p className="font-body-md text-xs text-on-surface-variant opacity-70 mt-2">
                A secure Razorpay payment window will open for you to complete
                your payment.
              </p>
            )}
          </section>
        </div>

        {/* Order summary */}
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-md h-fit">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-unit-md">
            Order Summary
          </h2>
          <div className="flex flex-col gap-3 max-h-72 overflow-y-auto mb-unit-md">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                />
                <div className="flex-1 flex flex-col text-sm">
                  <span className="font-body-md text-on-surface truncate">
                    {item.name}
                  </span>
                  <span className="font-body-md text-on-surface-variant opacity-70">
                    Qty {item.quantity}
                    {item.size && ` · Size ${item.size}`}
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 font-body-md text-sm text-on-surface-variant border-t border-outline-variant/30 pt-unit-md">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(itemsPrice)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Discount</span>
                <span>-{formatCurrency(discount)}</span>
              </div>
            )}
            {loyaltyDiscount > 0 && (
              <div className="flex justify-between text-primary">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">
                    stars
                  </span>
                  Points ({loyaltyPoints} pts)
                </span>
                <span>-{formatCurrency(loyaltyDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>
                {shippingPrice === 0 ? "Free" : formatCurrency(shippingPrice)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(taxPrice)}</span>
            </div>
            <div className="flex justify-between font-label-md text-label-md text-on-surface border-t border-outline-variant/30 pt-2 mt-1">
              <span>Total</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={placing}
            className="w-full mt-unit-md shiny-gold-gradient text-white py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow disabled:opacity-60"
          >
            {placing
              ? "Processing..."
              : paymentMethod === "Online"
                ? "Continue to Payment"
                : "Place Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
