import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { apiFetch, formatUsd } from "../lib/api";
import type { CouponValidation, Order } from "../types";

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "India",
  "Germany",
  "France",
  "Singapore",
  "Netherlands",
  "United Arab Emirates",
  "Other",
];

export function CheckoutPage() {
  const { user, cart, clearCart, notify } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [country, setCountry] = useState("United States");
  const [couponCode, setCouponCode] = useState(localStorage.getItem("canvavault_coupon") || "");
  const [couponValidation, setCouponValidation] = useState<CouponValidation | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      if (!name) setName(user.name);
      if (!email) setEmail(user.email);
    }
  }, [user, name, email]);

  const subtotalCents = cart.reduce((sum, item) => sum + item.product.price_cents * item.quantity, 0);

  useEffect(() => {
    if (couponCode.trim() && subtotalCents > 0) {
      apiFetch<CouponValidation>("/api/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code: couponCode, subtotal_cents: subtotalCents }),
      })
        .then(setCouponValidation)
        .catch(() => {});
    }
  }, [couponCode, subtotalCents]);

  const discountCents = couponValidation?.valid
    ? Math.round(subtotalCents * (couponValidation.discount_percent / 100))
    : 0;
  const totalCents = Math.max(0, subtotalCents - discountCents);

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#1F2937]">No items in checkout</h1>
        <Link to="/shop" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white font-semibold">
          Explore Templates
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        order_number: string;
        checkout_mode: string;
        checkout_url: string;
        stripe_session_id: string;
      }>("/api/checkout/session", {
        method: "POST",
        body: JSON.stringify({
          customer_email: email,
          customer_name: name,
          billing_country: country,
          coupon_code: couponValidation?.valid ? couponValidation.code : null,
          items: cart.map((c) => ({ product_id: c.product.id, quantity: c.quantity })),
        }),
      });

      clearCart();
      localStorage.removeItem("canvavault_coupon");

      if (res.checkout_mode === "stripe_live") {
        window.location.href = res.checkout_url;
      } else {
        navigate(`/checkout/pay?order=${encodeURIComponent(res.order_number)}&session_id=${encodeURIComponent(res.stripe_session_id)}`);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not start checkout", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-heading text-3xl font-bold text-[#1F2937] mb-8">Secure Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleCheckout}
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#6D28D9]">
            <Lock className="w-4 h-4" />
            Webhook-verified Stripe Checkout (USD)
          </div>

          <div>
            <label htmlFor="checkout-name" className="block text-sm font-medium text-[#374151] mb-1.5">
              Full Name
            </label>
            <input
              id="checkout-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Maya Lin"
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
          </div>

          <div>
            <label htmlFor="checkout-email" className="block text-sm font-medium text-[#374151] mb-1.5">
              Email Address (for order confirmation & Canva access link)
            </label>
            <input
              id="checkout-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
          </div>

          <div>
            <label htmlFor="checkout-country" className="block text-sm font-medium text-[#374151] mb-1.5">
              Billing Country
            </label>
            <select
              id="checkout-country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="checkout-coupon" className="block text-sm font-medium text-[#374151] mb-1.5">
              Coupon Code (optional)
            </label>
            <input
              id="checkout-coupon"
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="WELCOME20"
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
            {couponValidation && (
              <p className={`text-xs mt-1 ${couponValidation.valid ? "text-emerald-700" : "text-[#6B7280]"}`}>
                {couponValidation.message}
              </p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#F8F9FC] border border-[#E5E7EB] flex items-start gap-3">
            <CreditCard className="w-5 h-5 text-[#6D28D9] shrink-0 mt-0.5" />
            <div className="text-xs text-[#4B5563] leading-relaxed">
              <p className="font-semibold text-[#1F2937]">International Cards & Stripe Checkout</p>
              <p>
                Creates a pending order first. Digital Canva template access is unlocked strictly after backend verification of a signed Stripe payment webhook.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cart.some((item) => !item.product.whop_price_matches)}
            className="w-full py-3.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? "Creating Checkout Session..." : `Continue to Payment · ${formatUsd(totalCents)}`}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#1F2937]">Items ({cart.length})</h2>
            <div className="divide-y divide-[#F1F5F9]">
              {cart.map(({ product, quantity }) => (
                <div key={product.id} className="py-3 flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-[#1F2937]">{product.title}</p>
                    <p className="text-xs text-[#6B7280]">Qty: {quantity}</p>
                  </div>
                  <span className="font-semibold tabular-nums">{formatUsd(product.price_cents * quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#E5E7EB] pt-3 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal</span>
                <span>{formatUsd(subtotalCents)}</span>
              </div>
              {discountCents > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount</span>
                  <span>-{formatUsd(discountCents)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B5563]">
                <span>Applicable Taxes & Fees</span>
                <span className="font-medium text-emerald-700">$0.00 USD</span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Digital Delivery</span>
                <span className="font-medium text-emerald-700">$0.00 USD</span>
              </div>
              <div className="flex justify-between font-heading text-lg font-bold text-[#1F2937]">
                <span>Total (USD)</span>
                <span>{formatUsd(totalCents)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function CheckoutPayPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useStore();
  const orderNumber = params.get("order") || "";
  const [order, setOrder] = useState<Order | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;
    apiFetch<Order>(`/api/orders/${orderNumber}`).then(setOrder).catch(() => {});
  }, [orderNumber]);

  const handleConfirmSandboxPayment = async () => {
    if (!orderNumber) return;
    setConfirming(true);
    try {
      await apiFetch<Order>(`/api/checkout/sandbox-confirm/${orderNumber}`, { method: "POST" });
      notify("Payment verified via signed webhook! Templates unlocked.");
      navigate(`/checkout/success?order=${encodeURIComponent(orderNumber)}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Payment verification failed", "error");
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-14">
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 shadow-md space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" /> Stripe Test Checkout Gateway
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#1F2937]">Complete Payment</h1>
        {order ? (
          <div className="space-y-2 text-sm text-[#4B5563]">
            <p>Order: <strong className="text-[#1F2937]">{order.order_number}</strong></p>
            <p>Customer: <strong className="text-[#1F2937]">{order.customer_email}</strong></p>
            <p>Amount Due: <strong className="text-[#6D28D9] text-lg tabular-nums">{formatUsd(order.total_cents)}</strong></p>
            <p>Status: <span className="uppercase font-semibold">{order.payment_status}</span></p>
          </div>
        ) : (
          <p className="text-sm text-[#4B5563]">Loading pending order {orderNumber}...</p>
        )}
        <p className="text-xs text-[#6B7280]">
          Clicking below fires an HMAC-SHA256 signed Stripe webhook (`checkout.session.completed`) to `/api/webhooks/stripe` to verify payment and unlock your Canva template links.
        </p>
        <button
          type="button"
          disabled={confirming || !order}
          onClick={handleConfirmSandboxPayment}
          className="w-full py-3.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
        >
          {confirming ? "Verifying Signed Webhook..." : "Complete Test Payment"}
        </button>
      </div>
    </div>
  );
}

export function CheckoutSuccessPage() {
  const [params] = useSearchParams();
  const orderNumber = params.get("order") || "";
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!orderNumber) return;
    apiFetch<Order>(`/api/orders/${orderNumber}`).then(setOrder).catch(() => {});
  }, [orderNumber]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-8 sm:p-10 text-center shadow-sm space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-[#1F2937]">Order Confirmed!</h1>
        <p className="text-[#4B5563] text-sm sm:text-base">
          Your payment for order <strong>{orderNumber}</strong> has been verified. Your editable Canva template links are unlocked and a confirmation email has been sent to{" "}
          <strong>{order?.customer_email || "your inbox"}</strong>.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/purchases"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm"
          >
            <Sparkles className="w-4 h-4" /> Go to My Purchases
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3 rounded-xl border border-[#E5E7EB] hover:bg-[#F8F9FC] text-[#1F2937] font-semibold text-sm"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
