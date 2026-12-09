import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layers } from "lucide-react";
import { useStore } from "../context/StoreContext";

export function LoginPage() {
  const { login, notify } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const doLogin = async (targetEmail: string, targetPass: string) => {
    setError("");
    setLoading(true);
    try {
      const u = await login(targetEmail, targetPass);
      notify(`Welcome back, ${u.name}!`);
      navigate(u.role === "admin" ? "/admin" : "/purchases");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center mx-auto">
            <Layers className="w-5 h-5" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#1F2937]">Sign In to CanvaVault</h1>
          <p className="text-sm text-[#4B5563]">Access your purchased Canva template links and wishlist.</p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            doLogin(email, password);
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-[#374151] mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-[#374151] mb-1">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Login"}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E5E7EB] space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] text-center">
            Quick Demo Access
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => doLogin("maya@example.com", "Customer123!")}
              className="px-3 py-2 rounded-xl bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold hover:bg-[#DDD6FE] cursor-pointer"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => doLogin("admin@canvavault.io", "Admin123!")}
              className="px-3 py-2 rounded-xl bg-[#F3F4F6] text-[#1F2937] text-xs font-semibold hover:bg-gray-200 cursor-pointer"
            >
              Demo Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-[#4B5563]">
          New to CanvaVault?{" "}
          <Link to="/register" className="font-semibold text-[#6D28D9] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, notify } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = await register(name, email, password);
      notify(`Account created! Welcome, ${u.name}.`);
      navigate("/shop");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-heading text-2xl font-bold text-[#1F2937]">Create Your Account</h1>
          <p className="text-sm text-[#4B5563]">Keep all your Canva template purchases organized in one place.</p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-[#374151] mb-1">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-[#374151] mb-1">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
          </div>
          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-[#374151] mb-1">
              Password (min. 6 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-sm text-[#4B5563]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#6D28D9] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
