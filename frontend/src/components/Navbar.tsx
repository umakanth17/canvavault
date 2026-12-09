import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Heart,
  Layers,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import { useStore } from "../context/StoreContext";

export function Navbar() {
  const { user, categories, cart, wishlistIds, siteConfig } = useStore();
  const [catOpen, setCatOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      {siteConfig.announcement_banner && (
        <div className="bg-[#6D28D9] text-white text-xs sm:text-sm py-2 px-4 text-center font-medium">
          {siteConfig.announcement_banner}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 cursor-pointer">
          <span className="w-9 h-9 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center shadow-sm">
            <Layers className="w-5 h-5" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight text-[#1F2937]">
            Canva<span className="text-[#6D28D9]">Vault</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#374151]">
          <Link to="/" className="hover:text-[#6D28D9] transition-colors">
            Home
          </Link>
          <Link to="/shop" className="hover:text-[#6D28D9] transition-colors">
            Shop
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              aria-expanded={catOpen}
              className="inline-flex items-center gap-1 hover:text-[#6D28D9] transition-colors cursor-pointer py-2"
            >
              Categories <ChevronDown className="w-4 h-4" />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full w-72 rounded-2xl bg-white border border-[#E5E7EB] shadow-xl p-2 z-50">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/shop?category=${cat.slug}`}
                    onClick={() => setCatOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#EDE9FE] hover:text-[#4C1D95] transition-colors"
                  >
                    <span className="font-medium">{cat.name}</span>
                    <span className="text-xs text-[#6B7280] bg-[#F3F4F6] px-2 py-0.5 rounded-full">
                      {cat.product_count}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/shop?sort=best_selling" className="hover:text-[#6D28D9] transition-colors">
            Best Sellers
          </Link>
          <Link to="/about" className="hover:text-[#6D28D9] transition-colors">
            About Us
          </Link>
          <Link to="/contact" className="hover:text-[#6D28D9] transition-colors">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-3 shrink-0">
          <button
            type="button"
            aria-label="Search templates"
            onClick={() => setSearchOpen((v) => !v)}
            className="p-2 sm:p-2.5 rounded-xl text-[#374151] hover:bg-[#EDE9FE] hover:text-[#6D28D9] transition-colors cursor-pointer"
          >
            <Search className="w-5 h-5" />
          </button>

          <Link
            to="/account?tab=wishlist"
            aria-label="Wishlist"
            className="relative p-2 sm:p-2.5 rounded-xl text-[#374151] hover:bg-[#EDE9FE] hover:text-[#6D28D9] transition-colors"
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-[#8B5CF6] text-white text-[11px] font-semibold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative p-2 sm:p-2.5 rounded-xl text-[#374151] hover:bg-[#EDE9FE] hover:text-[#6D28D9] transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-[#6D28D9] text-white text-[11px] font-semibold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EDE9FE] text-[#4C1D95] text-sm font-semibold hover:bg-[#DDD6FE] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin
                </Link>
              )}
              <Link
                to="/purchases"
                className="px-3 py-2 rounded-xl text-sm font-medium text-[#374151] hover:bg-[#F3F4F6] transition-colors"
              >
                My Purchases
              </Link>
              <Link
                to="/account"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold hover:bg-[#5B21B6] transition-colors"
              >
                <UserIcon className="w-4 h-4" />
                {user.name.split(" ")[0]}
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-[#374151] hover:bg-[#F3F4F6] transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold hover:bg-[#5B21B6] transition-colors shadow-sm"
              >
                Sign Up
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 sm:p-2.5 rounded-xl text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex gap-2">
            <label htmlFor="header-search" className="sr-only">
              Search Canva templates
            </label>
            <input
              id="header-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Instagram kits, pitch decks, resumes, planners..."
              className="flex-1 rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              autoFocus
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold hover:bg-[#5B21B6] cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-2">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">
            Home
          </Link>
          <Link to="/shop" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">
            Shop All Templates
          </Link>
          <Link to="/shop?sort=best_selling" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">
            Best Sellers
          </Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">
            About Us
          </Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">
            Contact & Support
          </Link>
          <div className="pt-2 border-t border-[#E5E7EB] flex flex-wrap gap-2">
            {user ? (
              <>
                <Link
                  to="/purchases"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#EDE9FE] text-[#4C1D95] text-sm font-semibold"
                >
                  My Purchases
                </Link>
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold"
                >
                  My Account
                </Link>
                {user.role === "admin" && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#1F2937] text-white text-sm font-semibold"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
