"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Plus, Trash2, Ticket, Gift, X, Check,
  ToggleLeft, ToggleRight, Search, ShoppingBag,
  ChevronDown,
} from "lucide-react";

/* ─────────────────────── TYPES ─────────────────────── */

interface Tier { minAmount: number; discountPercent: number }
interface Coupon {
  _id: string; code: string; tiers: Tier[];
  expiryDate: string; isActive: boolean; maxDiscount?: number;
}

interface ProductRef { _id: string; name: string; }
interface ComboOffer {
  _id: string; title: string;
  buyQty: number; rewardType: "free_units" | "flat_off";
  getQty: number; flatDiscount: number;
  scope: "store" | "products" | "categories";
  applicableProducts: ProductRef[];
  applicableCategories: string[];
  isActive: boolean; expiryDate: string;
}

/* ─────────────────────── HELPERS ─────────────────────── */

const API = process.env.NEXT_PUBLIC_API_URL;
function getToken() { return JSON.parse(localStorage.getItem("userInfo") || "null")?.token ?? ""; }
function authHeaders() { return { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }; }
function fmtDate(iso: string) { return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }
function isExpired(iso: string) { return new Date(iso) < new Date(); }

function comboSummary(o: ComboOffer) {
  const reward = o.rewardType === "free_units"
    ? `get ${o.getQty} free`
    : `get ₹${o.flatDiscount} off`;
  const scope = o.scope === "store"
    ? "store-wide"
    : o.scope === "products"
    ? `${o.applicableProducts.length} product${o.applicableProducts.length !== 1 ? "s" : ""}`
    : `${(o.applicableCategories || []).length} categor${(o.applicableCategories || []).length !== 1 ? "ies" : "y"}`;
  return `Buy ${o.buyQty} → ${reward} · ${scope}`;
}

/* ─────────────────────── SHARED UI ─────────────────────── */

function StatusBadge({ active, expired }: { active: boolean; expired: boolean }) {
  if (expired) return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-100">Expired</span>;
  if (!active) return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200">Paused</span>;
  return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-100"><Check size={11} />Live</span>;
}

function StatCard({ label, value, color = "text-gray-800" }: { label: string; value: number; color?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition";

function Toast({ msg }: { msg: string }) {
  if (!msg) return null;
  return <div className="fixed top-6 right-6 z-50 bg-gray-900 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{msg}</div>;
}

/* ─────────────────────── PRODUCT PICKER ─────────────────────── */

function ProductPicker({
  selected, onChange,
}: {
  selected: ProductRef[];
  onChange: (products: ProductRef[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductRef[]>([]);
  const [loading, setLoading] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/products?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      const list: ProductRef[] = (data.data || []).map((p: any) => ({ _id: p._id, name: p.name }));
      // exclude already selected
      setResults(list.filter(p => !selected.find(s => s._id === p._id)));
    } finally { setLoading(false); }
  }, [selected]);

  const handleQuery = (v: string) => {
    setQuery(v);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => search(v), 300);
  };

  const add = (p: ProductRef) => {
    onChange([...selected, p]);
    setResults(r => r.filter(x => x._id !== p._id));
    setQuery("");
    setResults([]);
  };

  const remove = (id: string) => onChange(selected.filter(p => p._id !== id));

  return (
    <div className="space-y-2">
      {/* Selected chips */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map(p => (
            <span key={p._id} className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs px-2.5 py-1 rounded-full">
              <ShoppingBag size={11} />{p.name}
              <button onClick={() => remove(p._id)} className="text-indigo-400 hover:text-indigo-700 ml-0.5"><X size={11} /></button>
            </span>
          ))}
        </div>
      )}

      {/* Search box */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          className={`${inputCls} pl-8`}
          placeholder="Search products by name…"
          value={query}
          onChange={e => handleQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
      </div>

      {/* Dropdown */}
      {open && (query.length > 0) && (
        <div className="border border-gray-100 rounded-xl bg-white shadow-lg overflow-hidden max-h-44 overflow-y-auto">
          {loading && <p className="text-xs text-gray-400 px-4 py-3">Searching…</p>}
          {!loading && results.length === 0 && query && (
            <p className="text-xs text-gray-400 px-4 py-3">No products found</p>
          )}
          {results.map(p => (
            <button
              key={p._id}
              onMouseDown={() => add(p)}
              className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition flex items-center gap-2"
            >
              <Plus size={13} className="text-gray-400" />{p.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   COUPONS TAB
═══════════════════════════════════════════════════════════ */

function CouponsTab() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({ code: "", expiryDate: "", maxDiscount: "" });
  const [tiers, setTiers] = useState([{ minAmount: "", discountPercent: "" }]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/coupons`, { headers: authHeaders() });
      const data = await res.json();
      setCoupons(data.coupons || []);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCoupons(); }, [fetchCoupons]);

  const handleCreate = async () => {
    if (!form.code || !form.expiryDate) { showToast("Code and expiry date required"); return; }
    const validTiers = tiers.filter(t => t.minAmount && t.discountPercent);
    if (!validTiers.length) { showToast("Add at least one tier"); return; }
    setSaving(true);
    try {
      const res = await fetch(`${API}/coupons`, {
        method: "POST", headers: authHeaders(),
        body: JSON.stringify({
          code: form.code.toUpperCase(), expiryDate: form.expiryDate,
          maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
          tiers: validTiers.map(t => ({ minAmount: Number(t.minAmount), discountPercent: Number(t.discountPercent) })),
        }),
      });
      const data = await res.json();
      if (!data.success) { showToast(data.message); return; }
      setForm({ code: "", expiryDate: "", maxDiscount: "" });
      setTiers([{ minAmount: "", discountPercent: "" }]);
      setShowForm(false); fetchCoupons(); showToast("Coupon created ✓");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this coupon?")) return;
    await fetch(`${API}/coupons/${id}`, { method: "DELETE", headers: authHeaders() });
    fetchCoupons(); showToast("Coupon deleted");
  };

  const total = coupons.length;
  const active = coupons.filter(c => c.isActive && !isExpired(c.expiryDate)).length;
  const expired = coupons.filter(c => isExpired(c.expiryDate)).length;

  return (
    <div className="space-y-6">
      <Toast msg={toast} />

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total" value={total} />
        <StatCard label="Live" value={active} color="text-emerald-600" />
        <StatCard label="Expired" value={expired} color="text-red-500" />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{total} coupon{total !== 1 ? "s" : ""}</p>
        <button onClick={() => setShowForm(v => !v)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition">
          {showForm ? <X size={15} /> : <Plus size={15} />}{showForm ? "Cancel" : "New Coupon"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 space-y-5">
          <h3 className="font-semibold text-gray-800">New Tier Coupon</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <Field label="Coupon Code">
              <input className={inputCls} placeholder="e.g. SAVE20" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </Field>
            <Field label="Expiry Date">
              <input type="date" className={inputCls} value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} />
            </Field>
            <Field label="Max Discount ₹ (optional)">
              <input type="number" className={inputCls} placeholder="e.g. 500" value={form.maxDiscount} onChange={e => setForm({ ...form, maxDiscount: e.target.value })} />
            </Field>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Discount Tiers</p>
            {tiers.map((tier, i) => (
              <div key={i} className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                <Field label={`Tier ${i + 1} — Min Amount ₹`}>
                  <input type="number" className={inputCls} placeholder="e.g. 499" value={tier.minAmount}
                    onChange={e => { const u = [...tiers]; u[i].minAmount = e.target.value; setTiers(u); }} />
                </Field>
                <Field label="Discount %">
                  <div className="flex items-center gap-2">
                    <input type="number" className={inputCls} placeholder="e.g. 10" value={tier.discountPercent}
                      onChange={e => { const u = [...tiers]; u[i].discountPercent = e.target.value; setTiers(u); }} />
                    {tiers.length > 1 && (
                      <button onClick={() => setTiers(tiers.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500 transition"><X size={16} /></button>
                    )}
                  </div>
                </Field>
              </div>
            ))}
            <button onClick={() => setTiers([...tiers, { minAmount: "", discountPercent: "" }])} className="text-indigo-600 text-sm font-medium hover:underline">+ Add tier</button>
          </div>

          <div className="flex justify-end">
            <button onClick={handleCreate} disabled={saving} className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition">
              {saving ? "Creating…" : "Create Coupon"}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-400 text-sm">Loading…</div>
        ) : coupons.length === 0 ? (
          <div className="py-16 text-center"><Ticket className="mx-auto mb-3 text-gray-300" size={36} /><p className="text-gray-400 text-sm">No coupons yet. Create one above.</p></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Code", "Tiers", "Max Off", "Expires", "Status", ""].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {coupons.map(c => (
                <tr key={c._id} className="hover:bg-gray-50/60 transition">
                  <td className="px-5 py-4">
                    <span className="font-mono font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg text-xs tracking-widest">{c.code}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {c.tiers.map((t, i) => (
                        <span key={i} className="text-xs bg-violet-50 text-violet-700 border border-violet-100 px-2 py-0.5 rounded-full">₹{t.minAmount}+ → {t.discountPercent}%</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-600">{c.maxDiscount ? `₹${c.maxDiscount}` : "—"}</td>
                  <td className="px-5 py-4 text-gray-500">{fmtDate(c.expiryDate)}</td>
                  <td className="px-5 py-4"><StatusBadge active={c.isActive} expired={isExpired(c.expiryDate)} /></td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => handleDelete(c._id)} className="text-gray-400 hover:text-red-500 transition p-1"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   COMBO RULE BUILDER
═══════════════════════════════════════════════════════════ */

const defaultForm = {
  title: "",
  buyQty: "",
  rewardType: "free_units" as "free_units" | "flat_off",
  getQty: "",
  flatDiscount: "",
  scope: "store" as "store" | "products" | "categories",
  expiryDate: "",
};

function RuleBuilder({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  const [form, setForm] = useState(defaultForm);
  const [products, setProducts] = useState<ProductRef[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [allCategories, setAllCategories] = useState<{ name: string; slug: string; gender: string }[]>([]);

  // Load categories once
  useEffect(() => {
    fetch(`${API}/categories`)
      .then(r => r.json())
      .then(d => setAllCategories(d.data || []));
  }, []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));

  // Live preview sentence
  const preview = (() => {
    if (!form.buyQty) return null;
    const scopeLabel =
      form.scope === "products" && products.length ? " of selected products"
      : form.scope === "categories" && categories.length ? ` in ${categories.join(", ")}`
      : "";
    const cond = `Buy ${form.buyQty}${scopeLabel}`;
    const reward = form.rewardType === "free_units"
      ? (form.getQty ? `get ${form.getQty} free` : "get ? free")
      : (form.flatDiscount ? `get ₹${form.flatDiscount} off` : "get ₹? off");
    return `${cond} → ${reward}`;
  })();

  const handleSave = async () => {
    setError("");
    if (!form.title.trim()) { setError("Give this offer a title"); return; }
    if (!form.buyQty || Number(form.buyQty) < 1) { setError("Buy quantity must be at least 1"); return; }
    if (form.rewardType === "free_units" && (!form.getQty || Number(form.getQty) < 1)) { setError("Enter how many units are free"); return; }
    if (form.rewardType === "flat_off" && (!form.flatDiscount || Number(form.flatDiscount) < 1)) { setError("Enter the flat discount amount"); return; }
    if (!form.expiryDate) { setError("Set an expiry date"); return; }
    if (form.scope === "products" && products.length === 0) { setError("Add at least one product, or switch scope to Store-wide"); return; }
    if (form.scope === "categories" && categories.length === 0) { setError("Select at least one category, or switch scope to Store-wide"); return; }

    setSaving(true);
    try {
      const res = await fetch(`${API}/combo-offers`, {
        method: "POST", headers: authHeaders(),
        body: JSON.stringify({
          title: form.title.trim(),
          buyQty: Number(form.buyQty),
          rewardType: form.rewardType,
          getQty: form.rewardType === "free_units" ? Number(form.getQty) : 0,
          flatDiscount: form.rewardType === "flat_off" ? Number(form.flatDiscount) : 0,
          scope: form.scope,
          applicableProducts:   form.scope === "products"   ? products.map(p => p._id) : [],
          applicableCategories: form.scope === "categories" ? categories : [],
          expiryDate: form.expiryDate,
        }),
      });
      const data = await res.json();
      if (!data.success) { setError(data.message); return; }
      onSave();
    } finally { setSaving(false); }
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800">Build a Combo Rule</h3>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
      </div>

      {/* Step 1 — Title */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">1</span>
          <p className="text-sm font-semibold text-gray-700">Name this offer</p>
        </div>
        <Field label="Title">
          <input className={inputCls} placeholder="e.g. Weekend Bundle Deal" value={form.title} onChange={e => set("title", e.target.value)} />
        </Field>
      </div>

      <hr className="border-gray-100" />

      {/* Step 2 — Condition */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">2</span>
          <p className="text-sm font-semibold text-gray-700">Set the condition</p>
        </div>
        <Field label="Customer must buy at least">
          <div className="flex items-center gap-2">
            <input type="number" min={1} className={inputCls} placeholder="e.g. 2" value={form.buyQty} onChange={e => set("buyQty", e.target.value)} />
            <span className="text-sm text-gray-500 whitespace-nowrap">item(s)</span>
          </div>
        </Field>
      </div>

      <hr className="border-gray-100" />

      {/* Step 3 — Reward */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">3</span>
          <p className="text-sm font-semibold text-gray-700">Choose the reward</p>
        </div>

        {/* Reward type toggle */}
        <div className="grid grid-cols-2 gap-3">
          {(["free_units", "flat_off"] as const).map(rt => (
            <button key={rt} onClick={() => set("rewardType", rt)}
              className={`border-2 rounded-xl px-4 py-3 text-left transition ${form.rewardType === rt ? "border-violet-500 bg-violet-50" : "border-gray-100 hover:border-gray-200"}`}>
              <p className={`text-sm font-semibold ${form.rewardType === rt ? "text-violet-700" : "text-gray-600"}`}>
                {rt === "free_units" ? "🎁 Free Units" : "💸 Flat ₹ Off"}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {rt === "free_units" ? "Give extra units free" : "Deduct a fixed amount"}
              </p>
            </button>
          ))}
        </div>

        {/* Reward value */}
        {form.rewardType === "free_units" ? (
          <Field label="How many units are free?">
            <div className="flex items-center gap-2">
              <input type="number" min={1} className={inputCls} placeholder="e.g. 1" value={form.getQty} onChange={e => set("getQty", e.target.value)} />
              <span className="text-sm text-gray-500 whitespace-nowrap">unit(s) free</span>
            </div>
          </Field>
        ) : (
          <Field label="Discount amount">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">₹</span>
              <input type="number" min={1} className={inputCls} placeholder="e.g. 150" value={form.flatDiscount} onChange={e => set("flatDiscount", e.target.value)} />
              <span className="text-sm text-gray-500 whitespace-nowrap">off</span>
            </div>
          </Field>
        )}
      </div>

      <hr className="border-gray-100" />

      {/* Step 4 — Scope */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">4</span>
          <p className="text-sm font-semibold text-gray-700">Where does this apply?</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {([
            ["store",      "🏪", "Store-wide",        "Any product qualifies"],
            ["products",   "📦", "Specific Products",  "Only selected products"],
            ["categories", "🗂️", "Categories",         "All products in chosen categories"],
          ] as const).map(([s, emoji, label, hint]) => (
            <button key={s} onClick={() => set("scope", s)}
              className={`border-2 rounded-xl px-3 py-3 text-left transition ${form.scope === s ? "border-violet-500 bg-violet-50" : "border-gray-100 hover:border-gray-200"}`}>
              <p className={`text-sm font-semibold ${form.scope === s ? "text-violet-700" : "text-gray-600"}`}>
                {emoji} {label}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{hint}</p>
            </button>
          ))}
        </div>

        {form.scope === "products" && (
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Select Products</p>
            <ProductPicker selected={products} onChange={setProducts} />
          </div>
        )}

        {form.scope === "categories" && (
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Select Categories</p>
            {allCategories.length === 0 ? (
              <p className="text-xs text-gray-400">Loading categories…</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {allCategories.map(cat => {
                  const selected = categories.includes(cat.slug);
                  return (
                    <button
                      key={`${cat.slug}-${cat.gender}`}
                      onClick={() => setCategories(selected
                        ? categories.filter(s => s !== cat.slug)
                        : [...categories, cat.slug]
                      )}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        selected
                          ? "bg-violet-600 text-white border-violet-600"
                          : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:text-violet-600"
                      }`}
                    >
                      {selected && <Check size={11} />}
                      {cat.name}
                      <span className="opacity-60 capitalize">{cat.gender}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <hr className="border-gray-100" />

      {/* Step 5 — Expiry */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">5</span>
          <p className="text-sm font-semibold text-gray-700">Set expiry</p>
        </div>
        <Field label="Offer valid until">
          <input type="date" className={inputCls} value={form.expiryDate} onChange={e => set("expiryDate", e.target.value)} />
        </Field>
      </div>

      {/* Live preview */}
      {preview && (
        <div className="bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 flex items-center gap-2">
          <Gift size={15} className="text-violet-500 shrink-0" />
          <p className="text-sm text-violet-700 font-medium">{preview}</p>
        </div>
      )}

      {/* Error */}
      {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button onClick={onCancel} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2.5 rounded-xl border border-gray-200 transition">Cancel</button>
        <button onClick={handleSave} disabled={saving} className="bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-medium px-6 py-2.5 rounded-xl transition">
          {saving ? "Saving…" : "Save Offer"}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   COMBO OFFERS TAB
═══════════════════════════════════════════════════════════ */

function ComboOffersTab() {
  const [offers, setOffers] = useState<ComboOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBuilder, setShowBuilder] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/combo-offers`, { headers: authHeaders() });
      const data = await res.json();
      setOffers(data.data || []);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchOffers(); }, [fetchOffers]);

  const handleToggle = async (id: string) => {
    await fetch(`${API}/combo-offers/${id}/toggle`, { method: "PATCH", headers: authHeaders() });
    fetchOffers();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this offer?")) return;
    await fetch(`${API}/combo-offers/${id}`, { method: "DELETE", headers: authHeaders() });
    fetchOffers(); showToast("Offer deleted");
  };

  const total = offers.length;
  const active = offers.filter(o => o.isActive && !isExpired(o.expiryDate)).length;
  const expired = offers.filter(o => isExpired(o.expiryDate)).length;

  return (
    <div className="space-y-6">
      <Toast msg={toast} />

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total" value={total} />
        <StatCard label="Live" value={active} color="text-emerald-600" />
        <StatCard label="Expired" value={expired} color="text-red-500" />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{total} offer{total !== 1 ? "s" : ""}</p>
        {!showBuilder && (
          <button onClick={() => setShowBuilder(true)} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition">
            <Plus size={15} /> New Combo Rule
          </button>
        )}
      </div>

      {showBuilder && (
        <RuleBuilder
          onSave={() => { setShowBuilder(false); fetchOffers(); showToast("Combo offer saved ✓"); }}
          onCancel={() => setShowBuilder(false)}
        />
      )}

      {loading ? (
        <div className="py-16 text-center text-gray-400 text-sm">Loading…</div>
      ) : offers.length === 0 ? (
        <div className="py-16 text-center">
          <Gift className="mx-auto mb-3 text-gray-300" size={36} />
          <p className="text-gray-400 text-sm">No combo offers yet.</p>
          <button onClick={() => setShowBuilder(true)} className="mt-3 text-violet-600 text-sm font-medium hover:underline">Build your first rule →</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map(o => {
            const exp = isExpired(o.expiryDate);
            return (
              <div key={o._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{o.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{comboSummary(o)}</p>
                  </div>
                  <StatusBadge active={o.isActive} expired={exp} />
                </div>

                {/* Reward chip */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-xs bg-violet-50 text-violet-700 border border-violet-100 px-2 py-0.5 rounded-full">
                    {o.rewardType === "free_units" ? `🎁 ${o.getQty} free unit${o.getQty !== 1 ? "s" : ""}` : `💸 ₹${o.flatDiscount} off`}
                  </span>
                  <span className="text-xs bg-gray-50 text-gray-500 border border-gray-100 px-2 py-0.5 rounded-full">
                    {o.scope === "store"
                      ? "Store-wide"
                      : o.scope === "products"
                      ? `${o.applicableProducts.length} product${o.applicableProducts.length !== 1 ? "s" : ""}`
                      : `${(o.applicableCategories || []).length} categor${(o.applicableCategories || []).length !== 1 ? "ies" : "y"}`}
                  </span>
                </div>

                <p className="text-xs text-gray-400">Expires {fmtDate(o.expiryDate)}</p>

                <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                  <button onClick={() => handleToggle(o._id)} disabled={exp}
                    className={`flex items-center gap-1.5 text-xs font-medium transition ${exp ? "text-gray-300 cursor-not-allowed" : o.isActive ? "text-emerald-600 hover:text-emerald-700" : "text-gray-500 hover:text-gray-700"}`}>
                    {o.isActive ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
                    {o.isActive ? "Pause" : "Activate"}
                  </button>
                  <button onClick={() => handleDelete(o._id)} className="text-gray-400 hover:text-red-500 transition p-1"><Trash2 size={15} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PAGE ROOT
═══════════════════════════════════════════════════════════ */

type Tab = "coupons" | "combo";

export default function OffersPage() {
  const [tab, setTab] = useState<Tab>("coupons");

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Offers & Discounts</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage discount coupons and combo deal promotions</p>
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {([["coupons", "Coupons", Ticket], ["combo", "Combo Offers", Gift]] as const).map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id as Tab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${tab === id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {tab === "coupons" ? <CouponsTab /> : <ComboOffersTab />}
    </div>
  );
}
