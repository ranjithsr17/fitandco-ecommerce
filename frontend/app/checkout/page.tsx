"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { Check, Plus, Trash2, Edit3, Gift, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";
import { useComboOffers, offerAppliesToCart, computeComboDiscount, type ComboOffer } from "@/hooks/useComboOffers";

interface Address { _id: string; name: string; phone: string; address: string; district: string; state: string; pincode: string; }
interface CheckoutErrors { name?: string; phone?: string; address?: string; district?: string; state?: string; pincode?: string; payment?: string | null; addressSelect?: string | null; }

/* ── Combo Offer row in summary ── */
function ComboOfferRow({ offer, discount, cartItems }: { offer: ComboOffer; discount: number; cartItems: any[] }) {
  const qualifyingQty = cartItems
    .filter((item) => {
      if (offer.scope === "store") return true;
      if (offer.scope === "products") return offer.applicableProducts.some((p) => p._id === item.id);
      if (offer.scope === "categories") return offer.applicableCategories.includes(item.categorySlug ?? "");
      return false;
    })
    .reduce((s, i) => s + i.quantity, 0);

  const qualified = qualifyingQty >= offer.buyQty;

  return (
    <div className={`rounded-2xl border p-3 transition-all ${qualified ? "bg-emerald-50 border-emerald-200" : "bg-gray-50 border-gray-100 opacity-60"}`}>
      <div className="flex items-center gap-2">
        <Gift size={13} className={qualified ? "text-emerald-600" : "text-gray-400"} />
        <p className={`text-xs font-bold ${qualified ? "text-emerald-700" : "text-gray-500"}`}>{offer.title}</p>
      </div>
      <p className="text-[10px] text-gray-500 mt-0.5 ml-5">
        Buy {offer.buyQty} → {offer.rewardType === "free_units" ? `Get ${offer.getQty} free` : `₹${offer.flatDiscount} off`}
      </p>
      {qualified && discount > 0 && (
        <p className="text-[10px] text-emerald-600 font-bold mt-1 ml-5">✓ Saving ₹{discount}</p>
      )}
      {!qualified && (
        <p className="text-[10px] text-amber-500 mt-1 ml-5">
          Add {offer.buyQty - qualifyingQty} more item{offer.buyQty - qualifyingQty > 1 ? "s" : ""} to unlock
        </p>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  const { cart, subtotal, clearCart } = useCart();
  const router = useRouter();
  const { offers: allComboOffers } = useComboOffers();

  const fontStyle = { fontFamily: "'Poppins', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", letterSpacing: "0.2px" };

  const [activeStep, setActiveStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [coupon, setCoupon] = useState("");
  const [availableCoupons, setAvailableCoupons] = useState<any[]>([]);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState(false);
  const [showComboOffers, setShowComboOffers] = useState(true);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [upiId, setUpiId] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [newAddress, setNewAddress] = useState({ name: "", phone: "", address: "", district: "", state: "", pincode: "" });

  /* ── Compute combo discounts ── */
  const cartItemsForCombo = useMemo(() =>
    cart.map((item: any) => ({ id: item.id, categorySlug: item.categorySlug ?? "", price: item.price, quantity: item.quantity })),
  [cart]);

  const activeComboOffers = useMemo(() =>
    allComboOffers.filter((o) => offerAppliesToCart(o, cartItemsForCombo)),
  [allComboOffers, cartItemsForCombo]);

  const comboDiscountByOffer = useMemo(() => {
    const map: Record<string, number> = {};
    activeComboOffers.forEach((offer) => {
      const qualifyingItems = cartItemsForCombo.filter((item) => {
        if (offer.scope === "store") return true;
        if (offer.scope === "products") return offer.applicableProducts.some((p) => p._id === item.id);
        if (offer.scope === "categories") return offer.applicableCategories.includes(item.categorySlug);
        return false;
      });
      map[offer._id] = computeComboDiscount(offer, qualifyingItems);
    });
    return map;
  }, [activeComboOffers, cartItemsForCombo]);

  // Pick the single best combo discount (highest value)
  const bestComboDiscount = useMemo(() =>
    Math.max(0, ...Object.values(comboDiscountByOffer)),
  [comboDiscountByOffer]);

  const totalDiscount = couponDiscount + bestComboDiscount;
  const deliveryFee = subtotal >= 999 ? 0 : 49;
  const calculatedTotal = subtotal + deliveryFee - totalDiscount;
  const total = Math.max(0, Math.round(calculatedTotal));

  /* ── Fetch addresses ── */
  useEffect(() => {
    const fetchAddresses = async () => {
      let token = null;
      try { const ui = localStorage.getItem("userInfo"); token = ui ? JSON.parse(ui)?.token : null; } catch { token = null; }
      if (!token) return;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/address`, { headers: { Authorization: `Bearer ${token}` } });
        const response = await res.json();
        const fetched: Address[] = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
        if (res.ok) { setAddresses(fetched); if (fetched.length > 0) setSelectedAddress((prev) => prev || fetched[0]._id); }
      } catch (error) { console.error(error); }
    };
    fetchAddresses();
  }, []);

  /* ── Fetch coupons ── */
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons`)
      .then((r) => r.json())
      .then((data) => setAvailableCoupons(data.coupons || []))
      .catch(console.error);
  }, []);

  useEffect(() => { if (!loading && cart.length === 0 && !orderPlaced) router.push("/cart"); }, [cart, loading, router, orderPlaced]);
  useEffect(() => { setCouponDiscount(0); setCoupon(""); setCouponSuccess(false); setCouponError(""); }, [subtotal]);

  /* ── Payment field handlers ── */
  const handleCardNumberChange = (value: string) => { const d = value.replace(/\D/g, "").slice(0, 16); setCardNumber(d.match(/.{1,4}/g)?.join(" ") || ""); setErrors((p) => ({ ...p, payment: null })); };
  const handleExpiryChange = (value: string) => { const d = value.replace(/\D/g, "").slice(0, 4); setExpiry(d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d); setErrors((p) => ({ ...p, payment: null })); };
  const validateExpiry = () => { if (!expiry?.includes("/")) return false; const [m, y] = expiry.split("/"); const mn = parseInt(m); if (!mn || mn < 1 || mn > 12) return false; return new Date(parseInt("20" + y), mn) > new Date(); };
  const handleCvvChange = (value: string) => { setCvv(value.replace(/\D/g, "").slice(0, 3)); setErrors((p) => ({ ...p, payment: null })); };
  const validateUpi = () => /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim());

  /* ── Apply coupon ── */
  const handleApplyCoupon = async (codeInput?: string) => {
    const codeToApply = (codeInput || coupon).trim().toUpperCase();
    if (couponSuccess && codeToApply === coupon) { setCouponError("Coupon already applied"); return; }
    if (!codeToApply) { setCouponError("Enter coupon code"); return; }
    try {
      let token = null;
      try { const ui = localStorage.getItem("userInfo"); token = ui ? JSON.parse(ui)?.token : null; } catch { token = null; }
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons/apply`, {
        method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ code: codeToApply, cartTotal: subtotal }),
      });
      const data = await res.json();
      if (!data.success) { setCouponDiscount(0); setCouponSuccess(false); setCouponError(data.message); return; }
      setCouponDiscount(data.discount); setCouponSuccess(true); setCouponError(""); setCoupon(data.code);
      toast.success(data.message || "Coupon applied");
    } catch { setCouponError("Something went wrong"); }
  };

  /* ── Save address ── */
  const handleSaveAddress = async () => {
    const addrErrors: CheckoutErrors = {};
    if (!newAddress.name) addrErrors.name = "Required";
    if (!newAddress.phone) addrErrors.phone = "Required";
    if (!newAddress.address) addrErrors.address = "Required";
    if (!newAddress.district) addrErrors.district = "Required";
    if (!newAddress.state) addrErrors.state = "Required";
    if (!newAddress.pincode || newAddress.pincode.length < 6) addrErrors.pincode = "Invalid Pincode";
    if (Object.keys(addrErrors).length > 0) { setErrors(addrErrors); return; }

    let token = null;
    try { const ui = localStorage.getItem("userInfo"); token = ui ? JSON.parse(ui)?.token : null; } catch { token = null; }
    if (!token) return;

    try {
      const url = editingAddressId ? `${process.env.NEXT_PUBLIC_API_URL}/address/${editingAddressId}` : `${process.env.NEXT_PUBLIC_API_URL}/address`;
      const res = await fetch(url, { method: editingAddressId ? "PUT" : "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(newAddress) });
      const response = await res.json();
      const savedAddress = response.data || response;
      if (!savedAddress || !savedAddress._id) savedAddress._id = editingAddressId || Date.now().toString();
      if (!res.ok) { toast.error(response.message || "Failed to save address"); return; }
      if (editingAddressId) { setAddresses((prev) => prev.map((a) => (a._id === editingAddressId ? savedAddress : a))); setEditingAddressId(null); }
      else setAddresses((prev) => [...prev, savedAddress]);
      setSelectedAddress(savedAddress._id); setActiveStep(2); setShowAddAddress(false);
      setNewAddress({ name: "", phone: "", address: "", district: "", state: "", pincode: "" });
      setErrors((prev) => ({ ...prev, payment: null }));
    } catch (error) { console.error(error); }
  };

  /* ── Delete address ── */
  const handleDeleteAddress = async (id: string) => {
    let token = null;
    try { const ui = localStorage.getItem("userInfo"); token = ui ? JSON.parse(ui)?.token : null; } catch { token = null; }
    if (!token) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/address/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      setAddresses((prev) => { const updated = prev.filter((a) => a._id !== id); if (selectedAddress === id) setSelectedAddress(updated[0]?._id || null); return updated; });
    } catch (error) { console.error(error); }
  };

  /* ── Place order ── */
  const handlePlaceOrder = async () => {
    if (cart.length === 0) { toast.error("Your cart is empty"); return; }
    if (!selectedAddress) { setErrors((p) => ({ ...p, addressSelect: "Please select an address" })); return; }
    if (!paymentMethod) { setErrors((p) => ({ ...p, payment: "Select payment method" })); return; }
    if (paymentMethod === "card") {
      if (!cardNumber || cardNumber.replace(/\s/g, "").length !== 16) { setErrors((p) => ({ ...p, payment: "Invalid card number" })); return; }
      if (!validateExpiry()) { setErrors((p) => ({ ...p, payment: "Invalid expiry date" })); return; }
      if (!cvv || cvv.length !== 3) { setErrors((p) => ({ ...p, payment: "Invalid CVV" })); return; }
    }
    if (paymentMethod === "upi" && !validateUpi()) { setErrors((p) => ({ ...p, payment: "Invalid UPI ID" })); return; }

    const selectedAddr = addresses.find((a) => a._id === selectedAddress);
    if (!selectedAddr) return;

    let token = null;
    try { const ui = localStorage.getItem("userInfo"); token = ui ? JSON.parse(ui)?.token : null; } catch { token = null; }
    if (!token) return router.push("/account/login");

    setLoading(true);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          totalPrice: total,
          couponCode: couponSuccess ? coupon : undefined,
          orderItems: cart.filter((item) => item.id).map((item) => ({ product: item.id, name: item.name, image: item.image, price: item.price, quantity: item.quantity, variant: item.variant })),
          address: { name: selectedAddr.name, phone: selectedAddr.phone, address: selectedAddr.address, district: selectedAddr.district, state: selectedAddr.state, pincode: selectedAddr.pincode },
          paymentMethod,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      let responseData: any = null;
      try { responseData = await res.json(); } catch { responseData = null; }
      const order = responseData?.data || responseData || {};
      if (!res.ok || !order?._id) { toast.error(responseData?.message || "Order placement failed"); return; }
      setOrderPlaced(true); clearCart(); router.push(`/order-success?id=${order._id}`);
    } catch (error) {
      if ((error as any)?.name === "AbortError") toast.error("Request timed out. Please check your internet and try again.");
      else toast.error("Unable to place order. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div style={fontStyle} className="min-h-screen bg-[#F8F9FB] py-12 px-4 md:px-6 tracking-tight">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 space-y-6">
          <h1 className="text-3xl font-extrabold mb-8 text-gray-900">Checkout</h1>

          {/* DELIVERY */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <h2 className="text-lg font-bold">Delivery Information</h2>
              {activeStep === 1 && !showAddAddress && (
                <button onClick={() => setShowAddAddress(true)} className="flex items-center gap-1 text-[#E33E4F] text-xs font-bold hover:underline"><Plus size={14} /> ADD NEW ADDRESS</button>
              )}
            </div>

            {activeStep === 1 ? (
              <div className="space-y-6">
                {showAddAddress ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 bg-gray-50 rounded-2xl">
                    {["name", "phone", "address", "district", "state", "pincode"].map((field) => (
                      <div key={field} className={field === "address" ? "md:col-span-2 space-y-1" : "space-y-1"}>
                        <input placeholder={field.charAt(0).toUpperCase() + field.slice(1)} className={`w-full p-3 rounded-xl border outline-none text-sm ${(errors as any)[field] ? "border-red-500" : "border-gray-200"}`} value={(newAddress as any)[field] || ""} onChange={(e) => { setNewAddress({ ...newAddress, [field]: e.target.value }); setErrors({ ...errors, [field]: null }); }} />
                        {(errors as any)[field] && <p className="text-[10px] text-red-500 font-bold ml-1">{(errors as any)[field]}</p>}
                      </div>
                    ))}
                    <div className="md:col-span-2 flex gap-2 pt-2">
                      <button onClick={handleSaveAddress} className="bg-black text-white px-6 py-2 rounded-lg text-xs font-bold">SAVE ADDRESS</button>
                      <button onClick={() => { setShowAddAddress(false); setErrors((prev) => ({ ...prev, payment: null })); }} className="bg-gray-200 px-6 py-2 rounded-lg text-xs font-bold">CANCEL</button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div key={addr._id} onClick={() => { setSelectedAddress(addr._id); setErrors((p) => ({ ...p, addressSelect: null })); }} className={`group p-5 rounded-2xl border-2 cursor-pointer relative ${selectedAddress === addr._id ? "border-[#E33E4F]" : "border-gray-100"}`}>
                        <div className="flex justify-between items-start">
                          <p className="font-bold text-sm">{addr.name}</p>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100">
                            <button onClick={(e) => { e.stopPropagation(); setEditingAddressId(addr._id); setNewAddress({ name: addr.name || "", phone: addr.phone || "", address: addr.address || "", district: addr.district || "", state: addr.state || "", pincode: addr.pincode || "" }); setShowAddAddress(true); }} className="text-gray-400"><Edit3 size={14} /></button>
                            <button onClick={(e) => { e.stopPropagation(); handleDeleteAddress(addr._id); }} className="text-gray-400"><Trash2 size={14} /></button>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{addr.address}, {addr.district}, {addr.state} - {addr.pincode}</p>
                        {selectedAddress === addr._id && <Check size={16} className="absolute bottom-4 right-4 text-[#E33E4F]" />}
                      </div>
                    ))}
                  </div>
                )}
                {!showAddAddress && (
                  <div>
                    {errors.addressSelect && <p className="text-xs text-red-500 font-bold mb-4">{errors.addressSelect}</p>}
                    <button onClick={() => selectedAddress && setActiveStep(2)} disabled={!selectedAddress} className="bg-black text-white px-10 py-4 rounded-2xl font-bold uppercase text-xs disabled:bg-gray-200">Deliver Here</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-sm font-medium">Shipping to <span className="font-bold">{addresses.find((a) => a._id === selectedAddress)?.name}</span></p>
                <button onClick={() => setActiveStep(1)} className="text-[#E33E4F] text-xs font-black">EDIT</button>
              </div>
            )}
          </div>

          {/* PAYMENT */}
          <div className={`bg-white rounded-3xl p-8 shadow-sm border border-gray-100 ${activeStep === 1 ? "opacity-40 pointer-events-none" : ""}`}>
            <h2 className="text-lg font-bold mb-6 border-b pb-4">Payment Method</h2>
            <div className="space-y-4">
              {/* Card */}
              <div className={`border-2 rounded-2xl p-5 ${paymentMethod === "card" ? "border-[#E33E4F]" : "border-gray-50"}`}>
                <label className="flex items-center gap-3 cursor-pointer" onClick={() => { setPaymentMethod("card"); setErrors((p) => ({ ...p, payment: null })); }}>
                  <input type="radio" checked={paymentMethod === "card"} readOnly className="accent-[#E33E4F]" />
                  <span className="font-bold text-sm">Credit / Debit Card</span>
                </label>
                {paymentMethod === "card" && (
                  <div className="mt-6 space-y-4 pl-7">
                    <input className="w-full p-4 bg-gray-50 rounded-xl text-sm outline-none" placeholder="Card Number" value={cardNumber} onChange={(e) => handleCardNumberChange(e.target.value)} />
                    <div className="grid grid-cols-2 gap-4">
                      <input className="p-4 bg-gray-50 rounded-xl text-sm outline-none" placeholder="MM/YY" value={expiry} onChange={(e) => handleExpiryChange(e.target.value)} />
                      <input type="password" className="p-4 bg-gray-50 rounded-xl text-sm outline-none" placeholder="CVV" value={cvv} onChange={(e) => handleCvvChange(e.target.value)} />
                    </div>
                  </div>
                )}
              </div>

              {/* UPI */}
              <div className={`border-2 rounded-2xl p-5 ${paymentMethod === "upi" ? "border-[#E33E4F]" : "border-gray-50"}`}>
                <label className="flex items-center gap-3 cursor-pointer" onClick={() => { setPaymentMethod("upi"); setErrors((p) => ({ ...p, payment: null })); }}>
                  <input type="radio" checked={paymentMethod === "upi"} readOnly className="accent-[#E33E4F]" />
                  <span className="font-bold text-sm">UPI Payment</span>
                </label>
                {paymentMethod === "upi" && <div className="mt-4 pl-7"><input className="w-full p-4 bg-gray-50 rounded-xl text-sm outline-none" placeholder="vpa@upi" value={upiId} onChange={(e) => { setUpiId(e.target.value); setErrors((p) => ({ ...p, payment: null })); }} /></div>}
              </div>

              {/* COD */}
              <label onClick={() => { setPaymentMethod("cod"); setErrors((p) => ({ ...p, payment: null })); }} className={`flex items-center gap-3 p-5 rounded-2xl border-2 cursor-pointer ${paymentMethod === "cod" ? "border-[#E33E4F]" : "border-gray-50"}`}>
                <input type="radio" checked={paymentMethod === "cod"} readOnly className="accent-[#E33E4F]" />
                <span className="font-bold text-sm">Cash on Delivery</span>
              </label>
            </div>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 sticky top-10">
            <h2 className="text-xl font-bold mb-6">Order Summary</h2>

            {/* Cart items */}
            <div className="space-y-6 max-h-56 overflow-y-auto pr-2 border-b pb-6 text-sm">
              {cart.map((item) => (
                <div key={(item as any)._id} className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gray-50 rounded-2xl overflow-hidden shrink-0 border border-gray-100">
                    <img src={item.image || "/placeholder.png"} alt={item.name} onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png"; }} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold truncate text-gray-800 text-xs">{item.name}</h3>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Qty: {item.quantity}</p>
                    <p className="font-bold mt-0.5 text-gray-900 text-sm">₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Combo offers section */}
            {activeComboOffers.length > 0 && (
              <div className="border-b pb-4 pt-4">
                <button onClick={() => setShowComboOffers((v) => !v)} className="flex items-center justify-between w-full mb-3">
                  <div className="flex items-center gap-1.5">
                    <Gift size={13} className="text-violet-600" />
                    <p className="text-xs font-black uppercase tracking-wider text-gray-700">Combo Offers</p>
                    {bestComboDiscount > 0 && <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded-full">Saving ₹{bestComboDiscount}</span>}
                  </div>
                  {showComboOffers ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
                </button>
                {showComboOffers && (
                  <div className="space-y-2">
                    {activeComboOffers.map((offer) => (
                      <ComboOfferRow key={offer._id} offer={offer} discount={comboDiscountByOffer[offer._id] ?? 0} cartItems={cartItemsForCombo} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Coupon */}
            <div className="border-b pb-6 pt-4">
              <div className="flex gap-2">
                <input value={coupon} onChange={(e) => { setCoupon(e.target.value); setCouponError(""); setCouponSuccess(false); }}
                  placeholder="Coupon Code" className={`flex-1 bg-gray-50 rounded-xl px-4 py-3 text-xs outline-none border ${couponError ? "border-red-500" : "border-transparent focus:border-gray-200"}`} />
                <button onClick={() => handleApplyCoupon()} disabled={couponSuccess} className="bg-black text-white px-4 rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors disabled:bg-gray-300">
                  {couponSuccess ? "Applied" : "Apply"}
                </button>
              </div>
              {couponError && <p className="text-[10px] text-red-500 font-bold mt-1.5 ml-1 uppercase">{couponError}</p>}
              {couponSuccess && <p className="text-[10px] text-green-600 font-bold mt-1.5 ml-1 uppercase">🎉 Coupon saves ₹{couponDiscount.toLocaleString()}</p>}

              {availableCoupons.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-bold text-gray-500 uppercase">Available Coupons</p>
                  {availableCoupons.filter((c) => c.isPublic !== false).map((c) => {
                    const expired = new Date(c.expiryDate) < new Date();
                    return (
                      <div key={c._id} className={`p-3 rounded-xl border flex justify-between items-center ${expired ? "opacity-50" : "hover:border-black"}`}>
                        <div className="text-xs">
                          <p className="font-bold text-gray-800">{c.code}</p>
                          <div className="text-gray-500 mt-1">{Array.isArray(c.tiers) && c.tiers.map((t: any, i: number) => <span key={i} className="mr-2">₹{t.minAmount}+ → {t.discountPercent}%</span>)}</div>
                        </div>
                        <button disabled={expired || coupon === c.code} onClick={() => handleApplyCoupon(c.code)} className="text-xs font-bold text-[#E33E4F] hover:underline disabled:text-gray-400">
                          {coupon === c.code ? "APPLIED" : "APPLY"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Price breakdown */}
            <div className="space-y-3 pt-4 font-medium text-xs text-gray-500">
              <div className="flex justify-between"><span>Subtotal</span><span className="text-black font-bold">₹{subtotal.toLocaleString()}</span></div>
              <p className="text-[10px] text-gray-400">Inclusive of all taxes</p>
              <div className="flex justify-between"><span>Delivery</span><span className="text-black font-bold">{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span></div>
              {deliveryFee > 0 && <p className="text-[10px] text-gray-400">Free delivery on orders above ₹999</p>}

              {bestComboDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Combo Offer</span>
                  <span>-₹{bestComboDiscount.toLocaleString()}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-green-600 font-bold">
                  <span>Coupon</span>
                  <span>-₹{couponDiscount.toLocaleString()}</span>
                </div>
              )}
              {totalDiscount > 0 && (
                <div className="flex justify-between text-green-700 font-black text-xs bg-green-50 px-3 py-2 rounded-xl">
                  <span>Total Savings</span>
                  <span>-₹{totalDiscount.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between items-end pt-4 border-t text-2xl font-black text-gray-900">
                <span>Total</span>
                <span className="text-[#E33E4F]">₹{total.toLocaleString()}</span>
              </div>
            </div>

            {errors.payment && <p className="text-[10px] text-red-500 font-bold mt-4 text-center uppercase">{errors.payment}</p>}
            <button onClick={handlePlaceOrder} disabled={loading || activeStep === 1 || cart.length === 0 || !selectedAddress} className="w-full bg-[#E33E4F] text-white py-5 rounded-2xl font-bold text-lg mt-4 disabled:bg-gray-200">
              {loading ? "Processing..." : "Place Order"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
