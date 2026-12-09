import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, DollarSign, ExternalLink, RefreshCw, Save } from "lucide-react";
import { apiFetch, formatUsd } from "../lib/api";
import type { AdminProduct } from "../types";

interface PricingDraft {
  priceDollars: string;
  promoDollars: string;
  whopPriceDollars: string;
  whopUrl: string;
}

interface AdminPricingPanelProps {
  products: AdminProduct[];
  siteSettings: Record<string, string>;
  onUpdated: () => Promise<void>;
  notify: (text: string, tone?: "success" | "error" | "info") => void;
}

function centsToInput(cents: number | null): string {
  if (cents == null) return "";
  return (cents / 100).toFixed(2);
}

export function AdminPricingPanel({
  products,
  siteSettings,
  onUpdated,
  notify,
}: AdminPricingPanelProps) {
  const [currency, setCurrency] = useState(siteSettings.default_currency || "USD");
  const [drafts, setDrafts] = useState<Record<number, PricingDraft>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savingCurrency, setSavingCurrency] = useState(false);

  useEffect(() => {
    setCurrency(siteSettings.default_currency || "USD");
  }, [siteSettings]);

  useEffect(() => {
    const next: Record<number, PricingDraft> = {};
    for (const p of products) {
      next[p.id] = {
        priceDollars: centsToInput(p.price_cents),
        promoDollars: centsToInput(p.original_price_cents),
        whopPriceDollars: centsToInput(p.whop_price_cents),
        whopUrl: p.whop_checkout_url || "",
      };
    }
    setDrafts(next);
  }, [products]);

  const updateDraft = (productId: number, patch: Partial<PricingDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], ...patch },
    }));
  };

  const handleSaveCurrency = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCurrency(true);
    try {
      await apiFetch("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          settings: {
            ...siteSettings,
            currency,
            default_currency: currency,
          },
        }),
      });
      notify(`Default store currency saved as ${currency}`);
      await onUpdated();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save currency", "error");
    } finally {
      setSavingCurrency(false);
    }
  };

  const handleSaveProductPricing = async (product: AdminProduct, overrideDraft?: PricingDraft) => {
    const d = overrideDraft || drafts[product.id];
    if (!d) return;
    const priceCents = Math.round(Number(d.priceDollars) * 100);
    const promoCents = d.promoDollars.trim() ? Math.round(Number(d.promoDollars) * 100) : null;
    const whopPriceCents = d.whopPriceDollars.trim() ? Math.round(Number(d.whopPriceDollars) * 100) : null;

    if (Number.isNaN(priceCents) || priceCents < 0) {
      notify("Enter a valid website price", "error");
      return;
    }

    setSavingId(product.id);
    try {
      await apiFetch(`/api/admin/products/${product.id}/pricing`, {
        method: "PATCH",
        body: JSON.stringify({
          price_cents: priceCents,
          original_price_cents: promoCents,
          whop_price_cents: whopPriceCents,
          whop_checkout_url: d.whopUrl.trim() || null,
        }),
      });
      notify(`Updated pricing & Whop sync for "${product.title}"`);
      await onUpdated();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save product pricing", "error");
    } finally {
      setSavingId(null);
    }
  };

  const mismatches = products.filter((p) => !p.whop_price_matches);
  const mainBundle = products.find((p) => p.slug === "canva-template-complete-bundle");

  return (
    <div className="space-y-6">
      {/* Default Currency & Sync Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveCurrency}
          className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-[#6D28D9] font-semibold text-sm">
            <DollarSign className="w-4 h-4" /> Single Source of Truth Currency
          </div>
          <div>
            <label htmlFor="admin-default-currency" className="block text-xs font-semibold text-[#4B5563] uppercase mb-1">
              Default Store Currency
            </label>
            <select
              id="admin-default-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="USD">USD ($ — US Dollar)</option>
            </select>
            <p className="text-xs text-[#6B7280] mt-1.5">
              All storefront, cart, checkout, and Whop sync checks enforce USD ($XX.XX USD).
            </p>
          </div>
          <button
            type="submit"
            disabled={savingCurrency}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" /> Save Currency Setting
          </button>
        </form>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                Flagship Bundle & Whop Sync Status
              </span>
              <h2 className="font-heading text-xl font-bold text-[#1F2937] mt-1">
                {mainBundle ? mainBundle.title : "Canva Template Complete Bundle"}
              </h2>
              <p className="text-sm text-[#4B5563] mt-1">
                Main store price:{" "}
                <strong className="text-[#1F2937] tabular-nums">
                  {mainBundle ? formatUsd(mainBundle.price_cents) : "$100.00 USD"}
                </strong>{" "}
                · Whop URL:{" "}
                {mainBundle?.whop_checkout_url ? (
                  <a
                    href={mainBundle.whop_checkout_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#6D28D9] font-medium hover:underline inline-flex items-center gap-1"
                  >
                    Configured <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-amber-700 font-medium">Pending admin configuration below</span>
                )}
              </p>
            </div>

            {mismatches.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                {mismatches.length} Price Mismatch Warning(s)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" /> All Prices Synced with Whop
              </span>
            )}
          </div>

          <p className="text-xs text-[#6B7280] bg-[#F8F9FC] border border-[#E5E7EB] rounded-xl p-3">
            <strong>Safety Rule:</strong> If a product&apos;s Whop price differs from the website price, purchase buttons and checkout are automatically disabled with a warning until corrected here. Enter your real Whop checkout URL (never leave a placeholder).
          </p>
        </div>
      </div>

      {/* Product Pricing & Whop Table */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F8F9FC] text-xs uppercase text-[#6B7280] border-b border-[#E5E7EB]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Website Price (USD)</th>
              <th className="px-4 py-3">Promo / Compare-At (USD)</th>
              <th className="px-4 py-3">Whop Price (USD)</th>
              <th className="px-4 py-3 min-w-[240px]">Actual Whop Checkout URL</th>
              <th className="px-4 py-3">Sync Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {products.map((p) => {
              const d = drafts[p.id] || {
                priceDollars: centsToInput(p.price_cents),
                promoDollars: centsToInput(p.original_price_cents),
                whopPriceDollars: centsToInput(p.whop_price_cents),
                whopUrl: p.whop_checkout_url || "",
              };
              const draftMatches =
                !d.whopPriceDollars.trim() ||
                Math.round(Number(d.priceDollars) * 100) === Math.round(Number(d.whopPriceDollars) * 100);

              return (
                <tr key={p.id} className={p.slug === "canva-template-complete-bundle" ? "bg-[#F5F3FF]/60" : ""}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1F2937]">{p.title}</p>
                    <p className="text-xs text-[#6B7280]">{p.category_name}</p>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      aria-label={`Website price for ${p.title}`}
                      value={d.priceDollars}
                      onChange={(e) => updateDraft(p.id, { priceDollars: e.target.value })}
                      className="w-28 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-sm tabular-nums bg-white"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="None"
                      aria-label={`Promotional price for ${p.title}`}
                      value={d.promoDollars}
                      onChange={(e) => updateDraft(p.id, { promoDollars: e.target.value })}
                      className="w-28 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-sm tabular-nums bg-white"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      aria-label={`Whop price for ${p.title}`}
                      value={d.whopPriceDollars}
                      onChange={(e) => updateDraft(p.id, { whopPriceDollars: e.target.value })}
                      className={`w-28 rounded-lg border px-2.5 py-1.5 text-sm tabular-nums bg-white ${
                        draftMatches ? "border-[#E5E7EB]" : "border-amber-400 bg-amber-50"
                      }`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="url"
                      placeholder="https://whop.com/checkout/..."
                      aria-label={`Whop checkout URL for ${p.title}`}
                      value={d.whopUrl}
                      onChange={(e) => updateDraft(p.id, { whopUrl: e.target.value })}
                      className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-sm bg-white"
                    />
                  </td>
                  <td className="px-4 py-3">
                    {draftMatches ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Synced
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" /> Mismatch
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {!draftMatches && (
                        <button
                          type="button"
                          title="Match Whop price to Website price"
                          onClick={() => {
                            const synced = { ...d, whopPriceDollars: d.priceDollars };
                            updateDraft(p.id, synced);
                            handleSaveProductPricing(p, synced);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Sync
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={savingId === p.id}
                        onClick={() => handleSaveProductPricing(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingId === p.id ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
