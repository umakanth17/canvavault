import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, KeyRound, LogOut, Package, Sparkles, User as UserIcon } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../context/StoreContext";
import { apiFetch, formatUsd } from "../lib/api";
import type { Order, Product } from "../types";

export function AccountPage() {
  const { user, refreshUser, logout, notify } = useStore();
  const [params, setParams] = useSearchParams();
  const activeTab = params.get("tab") || "profile";
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [profileName, setProfileName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      apiFetch<Order[]>("/api/account/orders").then(setOrders).catch(() => {});
      apiFetch<Product[]>("/api/account/wishlist").then(setWishlist).catch(() => {});
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#1F2937]">Sign in to view your account</h1>
        <Link to="/login" className="inline-block mt-4 px-6 py-3 rounded-xl bg-[#6D28D9] text-white font-semibold">
          Login
        </Link>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/account/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: profileName }),
      });
      await refreshUser();
      notify("Profile updated");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update profile", "error");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/account/password", {
        method: "POST",
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      notify("Password updated successfully");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update password", "error");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#1F2937]">My Account</h1>
          <p className="text-sm text-[#4B5563] mt-1">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/purchases"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold hover:bg-[#5B21B6]"
          >
            <Sparkles className="w-4 h-4" /> My Purchases
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-sm font-semibold text-[#374151] hover:bg-gray-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#E5E7EB] pb-3">
        {[
          { key: "profile", label: "Profile & Security", icon: UserIcon },
          { key: "orders", label: `Order History (${orders.length})`, icon: Package },
          { key: "wishlist", label: `Wishlist (${wishlist.length})`, icon: Heart },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setParams({ tab: key })}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
              activeTab === key
                ? "bg-[#6D28D9] text-white"
                : "bg-white border border-[#E5E7EB] text-[#374151] hover:bg-[#EDE9FE]"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {activeTab === "profile" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleProfileSave} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#1F2937]">Profile Information</h2>
            <div>
              <label htmlFor="acc-name" className="block text-sm font-medium text-[#374151] mb-1">
                Full Name
              </label>
              <input
                id="acc-name"
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="acc-email" className="block text-sm font-medium text-[#374151] mb-1">
                Email Address
              </label>
              <input
                id="acc-email"
                type="email"
                disabled
                value={user.email}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8F9FC] px-4 py-2.5 text-sm text-[#6B7280]"
              />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer">
              Save Changes
            </button>
          </form>

          <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#1F2937] inline-flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#6D28D9]" /> Password Management
            </h2>
            <div>
              <label htmlFor="cur-pass" className="block text-sm font-medium text-[#374151] mb-1">
                Current Password
              </label>
              <input
                id="cur-pass"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="new-pass" className="block text-sm font-medium text-[#374151] mb-1">
                New Password
              </label>
              <input
                id="new-pass"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm"
              />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1F2937] text-white text-sm font-semibold cursor-pointer">
              Update Password
            </button>
          </form>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center text-sm text-[#4B5563]">
              You have not placed any orders yet.
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-heading font-bold text-[#1F2937]">{order.order_number}</span>
                    <span className="text-xs text-[#6B7280] ml-3">
                      {new Date(order.created_at_utc).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                        order.payment_status === "paid"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {order.payment_status}
                    </span>
                    <span className="font-heading font-bold text-[#1F2937] tabular-nums">
                      {formatUsd(order.total_cents)}
                    </span>
                  </div>
                </div>
                <ul className="text-sm text-[#4B5563] space-y-1">
                  {order.items.map((it) => (
                    <li key={it.id} className="flex justify-between">
                      <span>{it.product_title} × {it.quantity}</span>
                      <span className="tabular-nums">{formatUsd(it.price_cents * it.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "wishlist" && (
        <div>
          {wishlist.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center text-sm text-[#4B5563]">
              No saved templates in your wishlist yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlist.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
