import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, HelpCircle, Layers } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { apiFetch, resolveApiUrl } from "../lib/api";
import type { Purchase } from "../types";

export function PurchasesPage() {
  const { user } = useStore();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    apiFetch<Purchase[]>("/api/account/purchases")
      .then(setPurchases)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#1F2937]">Sign in to access your purchased templates</h1>
        <Link to="/login" className="inline-block mt-4 px-6 py-3 rounded-xl bg-[#6D28D9] text-white font-semibold">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Digital Library</span>
        <h1 className="font-heading text-3xl font-bold text-[#1F2937] mt-1">My Purchases</h1>
        <p className="text-sm text-[#4B5563] mt-1">
          Click <strong>Access Template</strong> on any purchased pack to open your Canva template-copy link.
        </p>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-white border border-[#E5E7EB] animate-pulse" />
      ) : purchases.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-12 text-center space-y-3">
          <Layers className="w-10 h-10 text-[#6D28D9] mx-auto" />
          <h2 className="font-heading text-xl font-semibold text-[#1F2937]">No unlocked templates yet</h2>
          <p className="text-sm text-[#4B5563]">
            Once an order completes payment verification, your Canva template links appear here automatically.
          </p>
          <Link to="/shop" className="inline-block px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold">
            Browse Templates
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {purchases.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-[#E5E7EB] p-5 sm:p-6 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
            >
              <div className="md:col-span-3">
                <img
                  src={resolveApiUrl(item.thumbnail_url)}
                  alt={item.product_title}
                  className="w-full aspect-[16/10] object-cover rounded-xl bg-[#EDE9FE] border border-[#E5E7EB]"
                />
              </div>

              <div className="md:col-span-6 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#4C1D95] font-semibold">
                    Order {item.order_number}
                  </span>
                  <span>Purchased {new Date(item.granted_at_utc).toLocaleDateString()}</span>
                  <span>· {item.template_quantity} templates</span>
                </div>

                <h2 className="font-heading text-xl font-bold text-[#1F2937]">{item.product_title}</h2>

                <div className="p-3 rounded-xl bg-[#F8F9FC] border border-[#E5E7EB] text-xs text-[#4B5563] whitespace-pre-line">
                  <strong className="text-[#1F2937] block mb-1">Editing Instructions:</strong>
                  {item.editing_instructions}
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col gap-2.5">
                <a
                  href={item.canva_access_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold shadow-sm"
                >
                  Access Template
                  <ExternalLink className="w-4 h-4" />
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E5E7EB] hover:bg-[#F8F9FC] text-xs font-semibold text-[#374151]"
                >
                  <HelpCircle className="w-4 h-4 text-[#6D28D9]" /> Need Access Support?
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
