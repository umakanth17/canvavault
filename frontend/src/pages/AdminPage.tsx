import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  DollarSign,
  FolderKanban,
  MessageSquare,
  Package,
  Plus,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { AdminPricingPanel } from "../components/AdminPricingPanel";
import { useStore } from "../context/StoreContext";
import { apiFetch, formatUsd } from "../lib/api";
import type {
  AdminOverview,
  AdminProduct,
  Category,
  Coupon,
  Order,
  Review,
  SupportTicket,
  User,
} from "../types";

type AdminTab =
  | "dashboard"
  | "pricing"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "coupons"
  | "reviews"
  | "settings";

export function AdminPage() {
  const { user, notify } = useStore();
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});

  // Product Form
  const [showProdForm, setShowProdForm] = useState(false);
  const [pTitle, setPTitle] = useState("");
  const [pSlug, setPSlug] = useState("");
  const [pShort, setPShort] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pPriceDollars, setPPriceDollars] = useState("19");
  const [pOrigDollars, setPOrigDollars] = useState("");
  const [pCatId, setPCatId] = useState<number>(1);
  const [pCanvaUrl, setPCanvaUrl] = useState("https://www.canva.com/design/DAG_new_template/view?mode=template");
  const [pWhopUrl, setPWhopUrl] = useState("");
  const [pWhopPriceDollars, setPWhopPriceDollars] = useState("");
  const [pQty, setPQty] = useState("30");
  const [pFeatures, setPFeatures] = useState("Editable in Free & Pro Canva, Print & Web Ready");
  const [pFeatured, setPFeatured] = useState(true);
  const [pPublished, setPPublished] = useState(true);

  // Coupon Form
  const [cCode, setCCode] = useState("");
  const [cPct, setCPct] = useState("15");

  // Category Form
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [ov, prods, cats, ords, custs, coups, revs, tix, sets] = await Promise.all([
        apiFetch<AdminOverview>("/api/admin/overview"),
        apiFetch<AdminProduct[]>("/api/admin/products"),
        apiFetch<Category[]>("/api/categories"),
        apiFetch<Order[]>("/api/admin/orders"),
        apiFetch<User[]>("/api/admin/customers"),
        apiFetch<Coupon[]>("/api/admin/coupons"),
        apiFetch<Review[]>("/api/admin/reviews"),
        apiFetch<SupportTicket[]>("/api/admin/tickets"),
        apiFetch<Record<string, string>>("/api/admin/settings"),
      ]);
      setOverview(ov);
      setProducts(prods);
      setCategories(cats);
      if (cats[0]) setPCatId(cats[0].id);
      setOrders(ords);
      setCustomers(custs);
      setCoupons(coups);
      setReviews(revs);
      setTickets(tix);
      setSiteSettings(sets);
    } catch {
      // handled by role guard
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadAll();
    }
  }, [user, loadAll]);

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="font-heading text-2xl font-bold text-[#1F2937]">Administrator Access Required</h1>
        <p className="text-sm text-[#4B5563]">Sign in with an administrator account to manage CanvaVault.</p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold">
          Go to Login
        </Link>
      </div>
    );
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug = pSlug.trim() || pTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      await apiFetch("/api/admin/products", {
        method: "POST",
        body: JSON.stringify({
          title: pTitle,
          slug,
          short_description: pShort,
          description: pDesc,
          price_cents: Math.round(Number(pPriceDollars) * 100),
          original_price_cents: pOrigDollars ? Math.round(Number(pOrigDollars) * 100) : null,
          category_id: Number(pCatId),
          canva_template_url: pCanvaUrl,
          whop_checkout_url: pWhopUrl.trim() || null,
          whop_price_cents: pWhopPriceDollars.trim()
            ? Math.round(Number(pWhopPriceDollars) * 100)
            : Math.round(Number(pPriceDollars) * 100),
          template_quantity: Number(pQty) || 1,
          included_features: pFeatures.split(",").map((s) => s.trim()).filter(Boolean),
          editing_instructions: "Open link and click 'Use template for new design' in Canva.",
          is_featured: pFeatured,
          is_published: pPublished,
        }),
      });
      notify("Product added to catalog");
      setShowProdForm(false);
      setPTitle("");
      setPSlug("");
      setPShort("");
      setPDesc("");
      setPWhopUrl("");
      setPWhopPriceDollars("");
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create product", "error");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await apiFetch(`/api/admin/products/${id}`, { method: "DELETE" });
      notify("Product updated/removed");
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete product", "error");
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/admin/coupons", {
        method: "POST",
        body: JSON.stringify({ code: cCode, discount_percent: Number(cPct), is_active: true }),
      });
      setCCode("");
      notify("Coupon created");
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create coupon", "error");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify({ name: catName, slug: catSlug, description: catDesc }),
      });
      setCatName("");
      setCatSlug("");
      setCatDesc("");
      notify("Category created");
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create category", "error");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ settings: siteSettings }),
      });
      notify("Site settings saved");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save settings", "error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Admin Console</span>
          <h1 className="font-heading text-3xl font-bold text-[#1F2937]">CanvaVault Store Management</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setTab("products");
            setShowProdForm(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Template Product
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5E7EB] pb-3">
        {[
          { id: "dashboard", label: "Dashboard & Analytics", icon: BarChart3 },
          { id: "pricing", label: "Pricing & Whop", icon: DollarSign },
          { id: "products", label: `Products (${products.length})`, icon: Package },
          { id: "categories", label: `Categories (${categories.length})`, icon: FolderKanban },
          { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: "customers", label: `Customers (${customers.length})`, icon: Users },
          { id: "coupons", label: `Coupons (${coupons.length})`, icon: Tag },
          { id: "reviews", label: `Reviews (${reviews.length})`, icon: Star },
          { id: "settings", label: "Settings & Tickets", icon: Settings },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as AdminTab)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              tab === id
                ? "bg-[#6D28D9] text-white"
                : "bg-white border border-[#E5E7EB] text-[#374151] hover:bg-[#EDE9FE]"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === "dashboard" && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: "Verified Revenue", value: formatUsd(overview.total_revenue_cents) },
              { label: "Paid Orders", value: `${overview.paid_orders} / ${overview.total_orders}` },
              { label: "Customers", value: String(overview.total_customers) },
              { label: "Published Templates", value: String(overview.total_products) },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">{kpi.label}</p>
                <p className="font-heading text-2xl font-bold text-[#1F2937] mt-2 tabular-nums">{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6">
              <h2 className="font-heading text-lg font-bold text-[#1F2937] mb-4">Top-Selling Templates</h2>
              <div className="space-y-3">
                {overview.top_products.map((tp) => (
                  <div key={tp.id} className="flex items-center justify-between text-sm border-b border-[#F1F5F9] pb-2">
                    <span className="font-medium text-[#1F2937]">{tp.title}</span>
                    <span className="text-[#6D28D9] font-semibold tabular-nums">{tp.sales_count} sales</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6">
              <h2 className="font-heading text-lg font-bold text-[#1F2937] mb-4">Revenue by Category</h2>
              {overview.revenue_by_category.length === 0 ? (
                <p className="text-sm text-[#4B5563]">No paid category revenue recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {overview.revenue_by_category.map((row) => (
                    <div key={row.category} className="flex items-center justify-between text-sm border-b border-[#F1F5F9] pb-2">
                      <span className="font-medium text-[#1F2937]">{row.category}</span>
                      <span className="font-semibold text-[#1F2937] tabular-nums">
                        {formatUsd(row.revenue_cents)} ({row.units} units)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "pricing" && (
        <AdminPricingPanel
          products={products}
          siteSettings={siteSettings}
          onUpdated={loadAll}
          notify={notify}
        />
      )}

      {tab === "products" && (
        <div className="space-y-6">
          {showProdForm && (
            <form onSubmit={handleCreateProduct} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
              <h2 className="font-heading text-lg font-bold text-[#1F2937]">Add New Canva Template</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prod-title" className="block text-xs font-semibold mb-1">Product Title</label>
                  <input id="prod-title" required value={pTitle} onChange={(e) => setPTitle(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="prod-slug" className="block text-xs font-semibold mb-1">URL Slug (auto if blank)</label>
                  <input id="prod-slug" value={pSlug} onChange={(e) => setPSlug(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="prod-cat" className="block text-xs font-semibold mb-1">Category</label>
                  <select id="prod-cat" value={pCatId} onChange={(e) => setPCatId(Number(e.target.value))} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm bg-white">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prod-url" className="block text-xs font-semibold mb-1">Canva Template Link</label>
                  <input id="prod-url" required value={pCanvaUrl} onChange={(e) => setPCanvaUrl(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="prod-price" className="block text-xs font-semibold mb-1">Price (USD)</label>
                  <input id="prod-price" type="number" step="0.01" required value={pPriceDollars} onChange={(e) => setPPriceDollars(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="prod-orig" className="block text-xs font-semibold mb-1">Original Price (USD, optional)</label>
                  <input id="prod-orig" type="number" step="0.01" value={pOrigDollars} onChange={(e) => setPOrigDollars(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="prod-whop-url" className="block text-xs font-semibold mb-1">Actual Whop Checkout URL (optional)</label>
                  <input id="prod-whop-url" type="url" placeholder="https://whop.com/checkout/..." value={pWhopUrl} onChange={(e) => setPWhopUrl(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="prod-whop-price" className="block text-xs font-semibold mb-1">Whop Price (USD, defaults to website price)</label>
                  <input id="prod-whop-price" type="number" step="0.01" value={pWhopPriceDollars} onChange={(e) => setPWhopPriceDollars(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="prod-qty" className="block text-xs font-semibold mb-1">Template Quantity</label>
                  <input id="prod-qty" type="number" value={pQty} onChange={(e) => setPQty(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="prod-feats" className="block text-xs font-semibold mb-1">Features (comma-separated)</label>
                  <input id="prod-feats" value={pFeatures} onChange={(e) => setPFeatures(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label htmlFor="prod-short" className="block text-xs font-semibold mb-1">Short Description</label>
                <input id="prod-short" required value={pShort} onChange={(e) => setPShort(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="prod-desc" className="block text-xs font-semibold mb-1">Full Description</label>
                <textarea id="prod-desc" required rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] p-3 text-sm" />
              </div>
              <div className="flex items-center gap-6 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} /> Featured
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={pPublished} onChange={(e) => setPPublished(e.target.checked)} /> Published
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer">
                  Save Product
                </button>
                <button type="button" onClick={() => setShowProdForm(false)} className="px-4 py-2.5 rounded-xl border border-[#E5E7EB] text-sm cursor-pointer">
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F9FC] text-xs uppercase text-[#6B7280] border-b border-[#E5E7EB]">
                <tr>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Sales</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-[#1F2937]">{p.title}</td>
                    <td className="px-4 py-3 text-[#4B5563]">{p.category_name}</td>
                    <td className="px-4 py-3 tabular-nums font-semibold">{formatUsd(p.price_cents)}</td>
                    <td className="px-4 py-3 tabular-nums">{p.sales_count}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${p.is_published ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                        {p.is_published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${p.title}`}
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateCategory} className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4 h-fit">
            <h2 className="font-heading text-lg font-bold text-[#1F2937]">Add Category</h2>
            <div>
              <label htmlFor="cat-name" className="block text-xs font-semibold mb-1">Name</label>
              <input id="cat-name" required value={catName} onChange={(e) => setCatName(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="cat-slug" className="block text-xs font-semibold mb-1">Slug</label>
              <input id="cat-slug" required value={catSlug} onChange={(e) => setCatSlug(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="cat-desc" className="block text-xs font-semibold mb-1">Description</label>
              <textarea id="cat-desc" rows={2} value={catDesc} onChange={(e) => setCatDesc(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] p-3 text-sm" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer">
              Create Category
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#F1F5F9]">
            {categories.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-heading font-semibold text-[#1F2937]">{c.name}</p>
                  <p className="text-xs text-[#6B7280]">{c.description}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold">
                  {c.product_count} items
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8F9FC] text-xs uppercase text-[#6B7280] border-b border-[#E5E7EB]">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-semibold">{o.order_number}</td>
                  <td className="px-4 py-3">{o.customer_email}</td>
                  <td className="px-4 py-3">{o.billing_country}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold">{formatUsd(o.total_cents)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${o.payment_status === "paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {o.payment_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "customers" && (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8F9FC] text-xs uppercase text-[#6B7280] border-b border-[#E5E7EB]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {customers.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 uppercase text-xs font-semibold">{u.role}</td>
                  <td className="px-4 py-3 text-[#6B7280]">{new Date(u.created_at_utc).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "coupons" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateCoupon} className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4 h-fit">
            <h2 className="font-heading text-lg font-bold text-[#1F2937]">Create Promotional Code</h2>
            <div>
              <label htmlFor="coup-code" className="block text-xs font-semibold mb-1">Coupon Code</label>
              <input id="coup-code" required value={cCode} onChange={(e) => setCCode(e.target.value.toUpperCase())} placeholder="LAUNCH25" className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="coup-pct" className="block text-xs font-semibold mb-1">Discount (%)</label>
              <input id="coup-pct" type="number" min={1} max={90} required value={cPct} onChange={(e) => setCPct(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer">
              Create Coupon
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#F1F5F9]">
            {coupons.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-heading font-bold text-[#1F2937]">{c.code}</p>
                  <p className="text-xs text-[#6B7280]">{c.discount_percent}% off · Used {c.usage_count} times</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/coupons/${c.id}/toggle`, { method: "PATCH" });
                    loadAll();
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                    c.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {c.is_active ? "Active" : "Paused"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "reviews" && (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#F1F5F9]">
          {reviews.map((r) => (
            <div key={r.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm text-[#1F2937]">
                  {r.author_name} · {r.rating}/5
                </p>
                <p className="text-sm text-[#4B5563]">{r.comment}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch(`/api/admin/reviews/${r.id}/toggle`, { method: "PATCH" });
                  loadAll();
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer shrink-0 ${
                  r.is_approved ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                }`}
              >
                {r.is_approved ? "Approved" : "Hidden"}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#1F2937]">Storefront Configuration</h2>
            {Object.entries(siteSettings).map(([key, val]) => (
              <div key={key}>
                <label htmlFor={`set-${key}`} className="block text-xs font-semibold uppercase text-[#4B5563] mb-1">
                  {key.replace(/_/g, " ")}
                </label>
                <input
                  id={`set-${key}`}
                  value={val}
                  onChange={(e) => setSiteSettings((prev) => ({ ...prev, [key]: e.target.value }))}
                  className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-sm"
                />
              </div>
            ))}
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer">
              Save Settings
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#1F2937] inline-flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#6D28D9]" /> Customer Support Tickets ({tickets.length})
            </h2>
            {tickets.length === 0 ? (
              <p className="text-sm text-[#4B5563]">No support tickets submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div key={t.id} className="p-3.5 rounded-xl bg-[#F8F9FC] border border-[#E5E7EB] text-sm">
                    <p className="font-semibold text-[#1F2937]">{t.subject}</p>
                    <p className="text-xs text-[#6B7280]">{t.name} ({t.email})</p>
                    <p className="text-[#4B5563] mt-1">{t.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
