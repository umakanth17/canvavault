import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Star, X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { formatUsd, resolveApiUrl } from "../lib/api";
import { PurchaseActions } from "./PurchaseActions";

export function QuickPreviewModal() {
  const { quickPreviewProduct, setQuickPreviewProduct, addToCart } = useStore();
  const navigate = useNavigate();
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    setImgIdx(0);
    if (!quickPreviewProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQuickPreviewProduct(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quickPreviewProduct, setQuickPreviewProduct]);

  if (!quickPreviewProduct) return null;

  const images = quickPreviewProduct.images.length
    ? quickPreviewProduct.images
    : [{ id: 0, image_url: `/api/previews/${quickPreviewProduct.slug}/0.svg`, alt_text: quickPreviewProduct.title, sort_order: 0 }];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Quick preview: ${quickPreviewProduct.title}`}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setQuickPreviewProduct(null)}
    >
      <div
        className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-[#E5E7EB] overflow-hidden grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#F8F9FC] p-4 flex flex-col gap-3">
          <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E5E7EB] bg-white">
            <img
              src={resolveApiUrl(images[imgIdx]?.image_url)}
              alt={images[imgIdx]?.alt_text}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  className={`flex-1 aspect-[16/10] rounded-lg overflow-hidden border-2 cursor-pointer ${
                    i === imgIdx ? "border-[#6D28D9]" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={resolveApiUrl(img.image_url)} alt={img.alt_text} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold">
                {quickPreviewProduct.category_name}
              </span>
              <button
                type="button"
                aria-label="Close quick preview"
                onClick={() => setQuickPreviewProduct(null)}
                className="p-1.5 rounded-lg text-[#4B5563] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="font-heading text-xl font-bold text-[#1F2937] mb-2">
              {quickPreviewProduct.title}
            </h2>

            <div className="flex items-center gap-2 text-sm text-[#4B5563] mb-3">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-semibold text-[#1F2937]">{quickPreviewProduct.rating_avg.toFixed(1)}</span>
              <span>· {quickPreviewProduct.template_quantity} editable templates</span>
            </div>

            <p className="text-sm text-[#4B5563] mb-4">{quickPreviewProduct.short_description}</p>

            <ul className="space-y-1.5 mb-5">
              {quickPreviewProduct.included_features.slice(0, 4).map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-sm text-[#374151]">
                  <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="font-heading text-2xl font-bold text-[#1F2937]">
                {formatUsd(quickPreviewProduct.price_cents)}
              </span>
              {quickPreviewProduct.original_price_cents && (
                <span className="text-sm text-[#9CA3AF] line-through">
                  {formatUsd(quickPreviewProduct.original_price_cents)}
                </span>
              )}
            </div>
            <PurchaseActions
              product={quickPreviewProduct}
              compact
              onBuyNow={() => {
                addToCart(quickPreviewProduct);
                setQuickPreviewProduct(null);
                navigate("/checkout");
              }}
              onAddToCart={() => {
                addToCart(quickPreviewProduct);
                setQuickPreviewProduct(null);
              }}
            />
            <Link
              to={`/products/${quickPreviewProduct.slug}`}
              onClick={() => setQuickPreviewProduct(null)}
              className="block text-center px-4 py-2 rounded-xl border border-[#E5E7EB] hover:bg-[#F8F9FC] text-sm font-semibold text-[#1F2937]"
            >
              View Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
