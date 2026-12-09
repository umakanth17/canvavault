import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { apiFetch } from "../lib/api";

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-8 sm:p-12 shadow-xs space-y-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> About CanvaVault
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1F2937]">
          Built to Help Creators & Teams Ship Professional Design in Minutes
        </h1>
        <p className="text-[#4B5563] leading-relaxed">
          CanvaVault was created as an independent digital design studio for entrepreneurs, content creators, students, job seekers, and agencies who want studio-grade layouts without spending hours building grids from scratch.
        </p>
        <p className="text-[#4B5563] leading-relaxed">
          Every pack in our catalog—from social media carousel systems and investor pitch decks to ATS-ready resumes and hyperlinked planners—is crafted around clear visual hierarchy, clean Canva layer naming, and Free + Pro account compatibility.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: "Quality Standards",
            body: "Every template pack undergoes typography, contrast, safe-zone, and alignment audits before release.",
          },
          {
            title: "Customer-First Delivery",
            body: "Automated webhook delivery unlocks your Canva template links immediately after checkout, backed by responsive support.",
          },
          {
            title: "Independent Marketplace",
            body: "CanvaVault is an independent business. All templates are original third-party creations compatible with Canva.",
          },
        ].map((card) => (
          <div key={card.title} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-2">
            <CheckCircle2 className="w-6 h-6 text-[#6D28D9]" />
            <h2 className="font-heading text-lg font-bold text-[#1F2937]">{card.title}</h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">{card.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: "Do I receive an editable Canva link or just static images?",
    a: "You receive an official Canva template-copy link. Clicking Access Template opens Canva and creates your own editable copy so you can change text, colors, fonts, and images freely.",
  },
  {
    q: "Do I need a Canva Pro subscription?",
    a: "No. All CanvaVault templates are designed using free Canva elements and Google Fonts so they work seamlessly on both Free and Pro Canva accounts.",
  },
  {
    q: "What is your refund policy for digital products?",
    a: "Because digital template links cannot be returned once accessed, all sales are generally final. However, if you experience a broken link or accidental duplicate purchase, contact support@canvavault.io within 7 days and we will resolve or refund promptly.",
  },
];

export function ContactPage() {
  const { user, notify } = useStore();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [orderNumber, setOrderNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/support/tickets", {
        method: "POST",
        body: JSON.stringify({ name, email, order_number: orderNumber || null, subject, message }),
      });
      notify(res.message);
      setSubject("");
      setMessage("");
      setOrderNumber("");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not send message", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-6 space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Customer Support</span>
          <h1 className="font-heading text-3xl font-bold text-[#1F2937] mt-1">Contact & Digital Access Help</h1>
          <p className="text-sm text-[#4B5563] mt-2">
            Need help opening a Canva link or have a licensing question? Reach us directly at{" "}
            <strong className="text-[#1F2937]">support@canvavault.io</strong>.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="font-heading text-xl font-bold text-[#1F2937]">Frequently Asked Questions</h2>
          {FAQS.map((item) => (
            <div key={item.q} className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-1.5">
              <h3 className="font-heading text-sm font-bold text-[#1F2937]">{item.q}</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs space-y-4 h-fit"
      >
        <h2 className="font-heading text-xl font-bold text-[#1F2937] inline-flex items-center gap-2">
          <Mail className="w-5 h-5 text-[#6D28D9]" /> Send a Support Request
        </h2>

        <div>
          <label htmlFor="sup-name" className="block text-sm font-medium text-[#374151] mb-1">Your Name</label>
          <input
            id="sup-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="sup-email" className="block text-sm font-medium text-[#374151] mb-1">Email Address</label>
          <input
            id="sup-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="sup-order" className="block text-sm font-medium text-[#374151] mb-1">Order ID (optional)</label>
          <input
            id="sup-order"
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="CV-2026-..."
            className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="sup-subject" className="block text-sm font-medium text-[#374151] mb-1">Subject</label>
          <input
            id="sup-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="sup-msg" className="block text-sm font-medium text-[#374151] mb-1">Message</label>
          <textarea
            id="sup-msg"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] p-3 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="w-full py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
        >
          {sending ? "Sending..." : "Submit Support Ticket"}
        </button>
      </form>
    </div>
  );
}

const LEGAL_DOCS: Record<string, { title: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "Information We Collect",
        body: "CanvaVault collects your name, email address, billing country, and order records strictly to process digital purchases, deliver Canva template links, and provide customer support.",
      },
      {
        heading: "Payments & Security",
        body: "All payment card details are processed directly by our PCI-DSS compliant payment provider (Stripe). CanvaVault never stores raw card numbers or plain-text passwords.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    sections: [
      {
        heading: "Independent Marketplace Disclosure",
        body: "CanvaVault is an independent third-party digital template marketplace. Products sold on CanvaVault are original templates compatible with Canva and are not affiliated with, endorsed by, or operated by Canva Pty Ltd.",
      },
      {
        heading: "Digital Delivery",
        body: "Access to editable Canva template-copy links is granted immediately upon backend payment verification.",
      },
    ],
  },
  refund: {
    title: "Refund & Cancellation Policy",
    sections: [
      {
        heading: "Digital Products",
        body: "Due to the instant, irrevocable nature of digital Canva template links, refunds are generally not issued once a template link has been accessed.",
      },
      {
        heading: "Exceptions",
        body: "If you encounter a technical issue, broken template link, or accidental duplicate order, email support@canvavault.io within 7 days of purchase for prompt assistance or a refund.",
      },
    ],
  },
  license: {
    title: "Digital Product License",
    sections: [
      {
        heading: "Permitted Use (Personal & Commercial End-Products)",
        body: "You may customize purchased Canva templates to create unlimited finished graphics, PDFs, presentations, or social media posts for yourself or your clients.",
      },
      {
        heading: "Prohibited Redistribution",
        body: "You may not resell, share, redistribute, or sublicense the editable Canva template link itself or offer the raw templates on competing marketplaces.",
      },
    ],
  },
};

export function LegalPage() {
  const { doc = "privacy" } = useParams<{ doc: string }>();
  const content = LEGAL_DOCS[doc] || LEGAL_DOCS.privacy;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-8 sm:p-10 shadow-xs space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" /> CanvaVault Legal & Policies
        </div>
        <h1 className="font-heading text-3xl font-bold text-[#1F2937]">{content.title}</h1>
        <div className="space-y-5">
          {content.sections.map((s) => (
            <section key={s.heading} className="space-y-1.5">
              <h2 className="font-heading text-lg font-semibold text-[#1F2937]">{s.heading}</h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
        <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap gap-3 text-sm">
          <Link to="/legal/privacy" className="text-[#6D28D9] hover:underline">Privacy</Link>
          <Link to="/legal/terms" className="text-[#6D28D9] hover:underline">Terms</Link>
          <Link to="/legal/refund" className="text-[#6D28D9] hover:underline">Refund Policy</Link>
          <Link to="/legal/license" className="text-[#6D28D9] hover:underline">Digital License</Link>
        </div>
      </div>
    </div>
  );
}
