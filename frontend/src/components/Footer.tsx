import { useState } from "react";
import { Link } from "react-router-dom";
import { Layers, Mail } from "lucide-react";
import { apiFetch } from "../lib/api";
import { useStore } from "../context/StoreContext";

export function Footer() {
  const { categories, notify } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      notify(res.message);
      setEmail("");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not subscribe", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#1F2937] text-gray-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-4">
            <span className="w-9 h-9 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </span>
            <span className="font-heading text-xl font-bold text-white">
              Canva<span className="text-[#C4B5FD]">Vault</span>
            </span>
          </Link>
          <p className="text-sm text-gray-300 leading-relaxed mb-4">
            Professionally crafted, instant-access editable Canva templates built for creators, founders, students, and agencies worldwide.
          </p>
          <p className="text-xs text-gray-400">Support: support@canvavault.io</p>
        </div>

        <div>
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Template Categories
          </h3>
          <ul className="space-y-2.5 text-sm text-gray-300">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link to={`/shop?category=${cat.slug}`} className="hover:text-[#C4B5FD] transition-colors">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Company & Legal
          </h3>
          <ul className="space-y-2.5 text-sm text-gray-300">
            <li><Link to="/about" className="hover:text-[#C4B5FD]">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-[#C4B5FD]">Contact & FAQ</Link></li>
            <li><Link to="/legal/privacy" className="hover:text-[#C4B5FD]">Privacy Policy</Link></li>
            <li><Link to="/legal/terms" className="hover:text-[#C4B5FD]">Terms & Conditions</Link></li>
            <li><Link to="/legal/refund" className="hover:text-[#C4B5FD]">Refund Policy</Link></li>
            <li><Link to="/legal/license" className="hover:text-[#C4B5FD]">Digital Product License</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Template Drops & Offers
          </h3>
          <p className="text-sm text-gray-300 mb-3">
            Get weekly template releases and subscriber-only discount codes.
          </p>
          <form onSubmit={handleSubscribe} className="space-y-2">
            <label htmlFor="footer-newsletter" className="sr-only">
              Email address
            </label>
            <div className="flex gap-2">
              <input
                id="footer-newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 min-w-0 rounded-xl bg-gray-800 border border-gray-700 px-3.5 py-2.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe"
                className="px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
              >
                <Mail className="w-4 h-4" />
                Join
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} CanvaVault. All rights reserved.</p>
          <p>
            Independent Third-Party Marketplace: CanvaVault is not affiliated with, endorsed by, or operated by Canva Pty Ltd.
          </p>
        </div>
      </div>
    </footer>
  );
}
