"use client";

import {
  Search,
  Package,
  RefreshCcw,
  CreditCard,
  Truck,
  User,
  Loader2,
  Send,
  CheckCircle2,
  ArrowRight,
  X,
  HelpCircle,
  LifeBuoy,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

/* ================= HELP CATEGORIES ================= */
/* Each category links to the relevant page in the app  */
/* AND filters the FAQ list below to matching questions */
const categories = [
  {
    key: "orders",
    title: "Your Orders",
    description: "Track, cancel, or manage your orders",
    icon: Package,
    href: "/account/orders",
    cta: "View your orders",
    accent: "blue",
  },
  {
    key: "returns",
    title: "Returns & Refunds",
    description: "Return items and check refund status",
    icon: RefreshCcw,
    href: "/account/orders",
    cta: "Manage returns",
    accent: "purple",
  },
  {
    key: "payments",
    title: "Payments",
    description: "Payment options and issues",
    icon: CreditCard,
    href: "/account/orders",
    cta: "Check payment status",
    accent: "green",
  },
  {
    key: "shipping",
    title: "Shipping & Delivery",
    description: "Shipping time and delivery issues",
    icon: Truck,
    href: "/track-order",
    cta: "Track an order",
    accent: "orange",
  },
  {
    key: "account",
    title: "Account Help",
    description: "Manage account settings",
    icon: User,
    href: "/account/settings",
    cta: "Go to settings",
    accent: "rose",
  },
] as const;

const accentStyles: Record<
  string,
  { bg: string; text: string; ring: string }
> = {
  blue: { bg: "bg-blue-50", text: "text-blue-600", ring: "ring-blue-200" },
  purple: {
    bg: "bg-purple-50",
    text: "text-purple-600",
    ring: "ring-purple-200",
  },
  green: { bg: "bg-green-50", text: "text-green-600", ring: "ring-green-200" },
  orange: {
    bg: "bg-orange-50",
    text: "text-orange-600",
    ring: "ring-orange-200",
  },
  rose: { bg: "bg-rose-50", text: "text-rose-600", ring: "ring-rose-200" },
};

/* ================= FAQS ================= */
/* Each FAQ is tagged with a category so the search bar  */
/* and the category cards above can both filter this list */
const faqs = [
  {
    category: "orders",
    q: "Where is my order?",
    a: "You can track your order in real time from the 'My Orders' section in your account, or use the Track Order page with your order ID and email.",
  },
  {
    category: "orders",
    q: "How do I check my order history?",
    a: "Log in and go to Account > My Orders to see every order you've placed, along with its current status.",
  },
  {
    category: "orders",
    q: "How do I cancel my order?",
    a: "Orders can be cancelled before they are shipped. Go to Account > My Orders, open the order, and click Cancel Order.",
  },
  {
    category: "returns",
    q: "How do I return a product?",
    a: "Go to Account > My Orders, select the item you'd like to return and click Return Item. Our team will arrange a pickup once approved.",
  },
  {
    category: "returns",
    q: "How long does a refund take?",
    a: "Once your returned item is received and inspected, refunds are processed within 5-7 business days to your original payment method.",
  },
  {
    category: "returns",
    q: "What items are not eligible for return?",
    a: "Items marked 'Final Sale', used or washed items, and innerwear cannot be returned for hygiene and quality reasons.",
  },
  {
    category: "payments",
    q: "What payment methods are accepted?",
    a: "We accept credit/debit cards, UPI, net banking, and cash on delivery (where available) at checkout.",
  },
  {
    category: "payments",
    q: "My payment failed but the amount was deducted. What now?",
    a: "Don't worry — if a payment fails, the deducted amount is automatically refunded by your bank within 5-7 business days. You can check your order's payment status in My Orders.",
  },
  {
    category: "payments",
    q: "Is it safe to pay on this site?",
    a: "Yes. All payments are processed through secure, encrypted payment gateways and we never store your card details.",
  },
  {
    category: "shipping",
    q: "How long does delivery take?",
    a: "Delivery usually takes 3-5 business days depending on your location. You'll receive tracking details by email once your order ships.",
  },
  {
    category: "shipping",
    q: "Do you offer international shipping?",
    a: "Currently we only ship within the country. International shipping support is on our roadmap.",
  },
  {
    category: "shipping",
    q: "How can I track my shipment?",
    a: "Use the Track Order page and enter your order ID and email address to see live shipment status.",
  },
  {
    category: "account",
    q: "How do I update my profile or password?",
    a: "Go to Account > Settings to update your name, email, password, and notification preferences.",
  },
  {
    category: "account",
    q: "How do I manage my saved addresses?",
    a: "Visit Account > Addresses to add, edit, or remove delivery addresses linked to your account.",
  },
  {
    category: "account",
    q: "I forgot my password. How do I reset it?",
    a: "On the login page, click 'Forgot Password' and follow the instructions sent to your registered email.",
  },
];

export default function HelpPage() {
  const [open, setOpen] = useState<number | null>(null);
  const { user } = useAuth();
  const { showToast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Search + category filter state for the FAQ section
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const faqSectionRef = useRef<HTMLDivElement | null>(null);

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    subject: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      showToast("Please fill in all fields", "error");
      return;
    }

    setSubmitting(true);

    try {
      const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/help`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(stored?.token ? { Authorization: `Bearer ${stored.token}` } : {}),
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        showToast(data.message || "Failed to send your query", "error");
        return;
      }

      setSubmitted(true);
      setForm({
        name: user?.name || "",
        email: user?.email || "",
        subject: "",
        message: "",
      });
      showToast("Query submitted successfully!", "success");
    } catch {
      showToast("Something went wrong. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Clicking a category card scrolls to & filters the FAQ list
  const handleCategoryClick = (key: string) => {
    setActiveCategory((prev) => (prev === key ? null : key));
    setOpen(null);
    setTimeout(() => {
      faqSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const clearFilters = () => {
    setActiveCategory(null);
    setSearchQuery("");
  };

  // Combined search + category filtering for the FAQ list
  const filteredFaqs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return faqs.filter((faq) => {
      const matchesCategory = activeCategory ? faq.category === activeCategory : true;

      const matchesQuery = query
        ? faq.q.toLowerCase().includes(query) ||
          faq.a.toLowerCase().includes(query) ||
          faq.category.toLowerCase().includes(query)
        : true;

      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, activeCategory]);

  const activeCategoryData = categories.find((c) => c.key === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      {/* Page Header */}
      <div className="text-center mb-10">
        <div className="w-14 h-14 rounded-2xl bg-black text-white flex items-center justify-center mx-auto mb-4">
          <LifeBuoy size={26} />
        </div>
        <h1 className="text-4xl font-semibold mb-2">Help Center</h1>
        <p className="text-gray-500 max-w-md mx-auto">
          Search our help articles or browse a topic below to find quick answers.
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-xl mx-auto mb-12 relative">
        <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setOpen(null);
          }}
          placeholder="Search help articles..."
          className="w-full border rounded-lg pl-10 pr-10 py-3 focus:outline-none focus:ring-2 focus:ring-black"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-700"
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Help Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const accent = accentStyles[cat.accent];
          const isActive = activeCategory === cat.key;

          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => handleCategoryClick(cat.key)}
              className={`border rounded-xl p-6 text-left hover:shadow-md transition group relative ${
                isActive ? `ring-2 ${accent.ring} border-transparent` : ""
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-3 rounded-lg ${accent.bg}`}>
                  <Icon className={accent.text} size={22} />
                </div>

                <Link
                  href={cat.href}
                  onClick={(e) => e.stopPropagation()}
                  className="opacity-0 group-hover:opacity-100 transition flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-black"
                >
                  {cat.cta} <ArrowRight size={12} />
                </Link>
              </div>

              <h3 className="font-semibold">{cat.title}</h3>
              <p className="text-sm text-gray-500">{cat.description}</p>

              {isActive && (
                <span
                  className={`absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full ${accent.bg} ${accent.text}`}
                >
                  Filtering FAQs
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-center text-xs text-gray-400 mb-16">
        Tip: click a topic above to jump to related questions, or use the link that appears on hover to go straight to that page.
      </p>

      {/* FAQ Section */}
      <div ref={faqSectionRef} className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-semibold mb-2 text-center">
          Frequently Asked Questions
        </h2>
        <p className="text-sm text-gray-500 text-center mb-6">
          {activeCategoryData
            ? `Showing questions about "${activeCategoryData.title}"`
            : "Browse all topics, or use search / categories above to narrow these down."}
        </p>

        {/* Active filter chips */}
        {(activeCategory || searchQuery) && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {activeCategoryData && (
              <span className="flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full">
                {activeCategoryData.title}
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  aria-label="Remove category filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full">
                "{searchQuery}"
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-gray-500 hover:text-black underline"
            >
              Clear all
            </button>
          </div>
        )}

        {filteredFaqs.length > 0 ? (
          <div className="space-y-4">
            {filteredFaqs.map((faq, index) => (
              <button
                key={`${faq.category}-${faq.q}`}
                type="button"
                className="border rounded-lg p-4 w-full text-left hover:bg-gray-50 transition"
                onClick={() => setOpen(open === index ? null : index)}
              >
                <div className="flex justify-between items-center font-medium gap-3">
                  <span>{faq.q}</span>
                  <span className="text-gray-400 shrink-0">
                    {open === index ? "−" : "+"}
                  </span>
                </div>

                {open === index && (
                  <p className="text-gray-500 text-sm mt-2">{faq.a}</p>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center border rounded-xl p-10">
            <HelpCircle className="mx-auto mb-3 text-gray-300" size={36} />
            <h3 className="font-semibold mb-1">No matching questions</h3>
            <p className="text-sm text-gray-500 mb-4">
              We couldn't find anything matching your search. Try a different
              term, or contact our support team below.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold underline hover:text-black"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Contact Support */}
      <div className="mt-16 bg-gray-50 rounded-xl p-10">
        {!showForm && !submitted && (
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-2">Still need help?</h3>

            <p className="text-gray-500 mb-6">
              Our support team is available 24/7
            </p>

            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="bg-black text-white px-6 py-3 rounded-lg hover:opacity-90 transition"
            >
              Contact Support
            </button>

            {user && (
              <p className="text-xs text-gray-400 mt-4">
                Want to check on a previous query?{" "}
                <a
                  href="/account/help"
                  className="underline hover:text-black"
                >
                  View my queries
                </a>
              </p>
            )}
          </div>
        )}

        {submitted && (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Query Submitted!</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Thanks for reaching out. Our team will review your message and
              get back to you by email{user ? " or you can track it from your account" : ""}.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="border border-gray-300 px-6 py-3 rounded-lg hover:bg-white transition"
              >
                Send another query
              </button>
              {user && (
                <a
                  href="/account/help"
                  className="bg-black text-white px-6 py-3 rounded-lg hover:opacity-90 transition"
                >
                  View my queries
                </a>
              )}
            </div>
          </div>
        )}

        {showForm && !submitted && (
          <div className="max-w-2xl mx-auto">
            <h3 className="text-xl font-semibold mb-2 text-center">
              Contact Support
            </h3>
            <p className="text-gray-500 mb-6 text-center">
              Tell us what's going on and we'll get back to you as soon as
              possible.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-400 tracking-widest">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full border rounded-lg px-4 py-3 mt-2 focus:outline-none focus:ring-2 focus:ring-black bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-gray-400 tracking-widest">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="name@email.com"
                    className="w-full border rounded-lg px-4 py-3 mt-2 focus:outline-none focus:ring-2 focus:ring-black bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-widest">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="e.g. Order not delivered yet"
                  className="w-full border rounded-lg px-4 py-3 mt-2 focus:outline-none focus:ring-2 focus:ring-black bg-white"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-widest">
                  Message
                </label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Describe your issue in detail..."
                  rows={5}
                  className="w-full border rounded-lg px-4 py-3 mt-2 focus:outline-none focus:ring-2 focus:ring-black bg-white resize-none"
                  required
                />
              </div>

              <div className="flex items-center gap-3 justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-gray-300 px-6 py-3 rounded-lg hover:bg-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-black text-white px-6 py-3 rounded-lg hover:opacity-90 transition flex items-center gap-2 min-w-[140px] justify-center"
                >
                  {submitting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <>
                      <Send size={16} /> Submit Query
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}