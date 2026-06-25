"use client";

import { useParams, useRouter, usePathname } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  Star, ShoppingBag, ChevronDown, X, Truck, RotateCcw, ShieldCheck, Gift,
} from "lucide-react";
import MyImage from "@/components/MyImage";
import toast from "react-hot-toast";
import { useComboOffers, offerAppliesToProduct, type ComboOffer } from "@/hooks/useComboOffers";

/* ---------------- ACCORDION ---------------- */
function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button type="button" onClick={() => setOpen(!open)} className="w-full flex justify-between items-center py-3 text-xs font-bold uppercase tracking-[0.15em] hover:text-amber-600 transition-colors">
        {title}
        <ChevronDown size={16} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="pb-4 text-sm text-gray-600 animate-in fade-in slide-in-from-top-2 duration-300">{children}</div>}
    </div>
  );
}

/* ---------------- COMBO OFFER BANNER ---------------- */
function ComboOfferBanner({ offer, currentQty }: { offer: ComboOffer; currentQty: number }) {
  const remaining = offer.buyQty - currentQty;
  const qualified = currentQty >= offer.buyQty;

  const rewardLabel =
    offer.rewardType === "free_units"
      ? `Get ${offer.getQty} unit${offer.getQty > 1 ? "s" : ""} FREE`
      : `Get ₹${offer.flatDiscount} OFF`;

  return (
    <div className={`rounded-2xl border-2 p-4 transition-all ${
      qualified
        ? "bg-emerald-50 border-emerald-300"
        : "bg-amber-50 border-amber-200"
    }`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-xl ${qualified ? "bg-emerald-100" : "bg-amber-100"}`}>
          <Gift size={16} className={qualified ? "text-emerald-600" : "text-amber-600"} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-black uppercase tracking-wider ${qualified ? "text-emerald-700" : "text-amber-700"}`}>
            {offer.title}
          </p>
          <p className={`text-sm font-bold mt-0.5 ${qualified ? "text-emerald-800" : "text-amber-800"}`}>
            Buy {offer.buyQty} → {rewardLabel}
          </p>
          {qualified ? (
            <p className="text-xs text-emerald-600 font-semibold mt-1">
              ✓ Offer applied! Discount shown at checkout.
            </p>
          ) : (
            <p className="text-xs text-amber-600 mt-1">
              Add {remaining} more item{remaining > 1 ? "s" : ""} to unlock this offer
            </p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {!qualified && (
        <div className="mt-3 ml-11">
          <div className="h-1.5 bg-amber-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((currentQty / offer.buyQty) * 100, 100)}%` }}
            />
          </div>
          <p className="text-[10px] text-amber-500 mt-1">{currentQty}/{offer.buyQty} items added</p>
        </div>
      )}
    </div>
  );
}

/* ---------------- MAIN PAGE ---------------- */
export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const productId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const categoryParam = Array.isArray(params?.category) ? params.category[0] : params?.category ?? "";

  const { addToCart, cart } = useCart();
  const { user, token } = useAuth() as any;
  const { showToast } = useToast();
  const { offers: allOffers } = useComboOffers();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [deleteReviewModal, setDeleteReviewModal] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);
  const [reviewStats, setReviewStats] = useState({ average: 0, total: 0 });

  useEffect(() => {
    const total = reviews.length;
    if (total === 0) { setReviewStats({ average: 0, total: 0 }); return; }
    const avg = reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / total;
    setReviewStats({ average: Number(avg.toFixed(1)), total });
  }, [reviews]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${productId}`);
        if (!res.ok) throw new Error("Failed to fetch product");
        const data = await res.json();
        setProduct(data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    if (productId) fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (product?.variants?.length > 0) setSelectedColor(product.variants[0].color);
  }, [product]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${productId}/reviews`);
        if (!res.ok) return;
        const data = await res.json();
        setReviews(data.data || []);
      } catch (err) { console.error(err); }
    };
    if (productId) fetchReviews();
  }, [productId]);

  useEffect(() => {
    if (!user || reviews.length === 0) return;
    const myReview = reviews.find((r: any) => r.user?._id === user._id || r.user === user._id);
    if (myReview) { setReviewRating(myReview.rating); setReviewComment(myReview.comment); setIsEditing(true); }
    else { setIsEditing(false); setReviewRating(0); setReviewComment(""); }
  }, [reviews, user]);

  /* ── Combo offer matching ── */
  const applicableOffers = useMemo(() => {
    if (!product || !allOffers.length) return [];
    return allOffers.filter((o) =>
      offerAppliesToProduct(o, product._id, categoryParam)
    );
  }, [product, allOffers, categoryParam]);

  // Total qty of this product currently in cart
  const qtyInCartForProduct = useMemo(() => {
    return cart
      .filter((item: any) => item.id === product?._id)
      .reduce((s: number, item: any) => s + item.quantity, 0);
  }, [cart, product]);

  const totalQtyWithCurrent = qtyInCartForProduct + quantity;

  /* ── Handlers ── */
  const handleAddToCart = () => {
    if (!user) {
      showToast("Please sign in to add items to your bag");
      router.push(`/account/login?redirect=${pathname}`);
      return;
    }
    if (!selectedSize) return;
    if (quantity > remainingStock) {
      toast.error(`Only ${remainingStock} more items available for this size.`);
      return;
    }
    const safeQuantity = Math.min(quantity, remainingStock);
    if (safeQuantity <= 0) { showToast("No stock available for this size"); return; }

    addToCart({ id: product._id, name: product.name, price: product.price, image: images[0] || "", quantity: safeQuantity, variant: { color: selectedColor, size: selectedSize }, maxStock: totalStockForSize });
    showToast(`Added ${product.name} to bag`);
  };

  const handleSubmitReview = async () => {
    if (!user) { showToast("Please login to post a review"); router.push(`/account/login?redirect=${pathname}`); return; }
    if (!reviewRating) { toast.error("Please select rating"); return; }
    if (!reviewComment.trim()) { toast.error("Please write a comment"); return; }
    try {
      setSubmittingReview(true);
      const method = isEditing ? "PUT" : "POST";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${productId}/reviews`, {
        method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      const result = await res.json();
      if (!res.ok) { toast.error(result.message || "Failed"); return; }
      if (method === "PUT") { setReviews((prev) => prev.map((r) => (r._id === result.data._id ? result.data : r))); showToast("Review updated!"); }
      else { setReviews((prev) => [result.data, ...prev]); showToast("Thank you for your review!"); }
      setIsEditing(false); setReviewRating(0); setReviewComment("");
    } catch (err) { console.error(err); } finally { setSubmittingReview(false); }
  };

  const handleDeleteReview = async () => {
    if (!user || !reviewToDelete) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${productId}/reviews`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      const result = await res.json();
      if (!res.ok) { toast.error(result.message || "Failed to delete"); return; }
      setReviews((prev) => prev.filter((r) => r._id !== reviewToDelete));
      setReviewRating(0); setReviewComment(""); setIsEditing(false);
      showToast("Review deleted successfully");
    } catch (err) { console.error(err); }
  };

  const variants = product?.variants || [];
  let activeVariant = variants.find((v: any) => v.color?.toLowerCase() === selectedColor?.toLowerCase());
  if (!activeVariant && !variants.length) activeVariant = { images: product?.images || [], sizes: product?.inventory || [] };

  const images = activeVariant?.images || [];
  const sizes = activeVariant?.sizes || [];
  const details = product?.details || [];
  const activeStockEntry = sizes.find((i: any) => i.size === selectedSize);
  const totalStockForSize = activeStockEntry ? activeStockEntry.stock : 0;
  const mainImage = useMemo(() => images.length > 0 ? images[currentImage] || images[0] : "/placeholder.png", [images, currentImage]);
  const existingInCart = useMemo(() => cart.find((item: any) => item.id === product?._id && item.variant?.color === selectedColor && item.variant?.size === selectedSize), [cart, product, selectedColor, selectedSize]);
  const qtyInCart = existingInCart ? existingInCart.quantity : 0;
  const remainingStock = Math.max(0, totalStockForSize - qtyInCart);

  if (loading) return <div className="py-40 text-center animate-pulse font-medium text-gray-400">Loading details...</div>;
  if (!product) return <div className="py-40 text-center font-medium">Product not found</div>;

  return (
    <main className="max-w-[1300px] mx-auto px-6 py-12 lg:py-20">
      {isFullScreen && images.length > 0 && (
        <div className="fixed inset-0 z-[999] bg-black/90 flex items-center justify-center">
          <button onClick={() => setIsFullScreen(false)} className="absolute top-6 right-6 text-white hover:rotate-90 transition-transform"><X size={32} /></button>
          <img src={images[currentImage]} alt={product.name} className="max-w-[90%] max-h-[90%] object-contain rounded-xl shadow-2xl" />
          {images.length > 1 && <button onClick={() => setCurrentImage((i) => (i === 0 ? images.length - 1 : i - 1))} className="absolute left-6 text-white text-3xl">‹</button>}
          {images.length > 1 && <button onClick={() => setCurrentImage((i) => (i === images.length - 1 ? 0 : i + 1))} className="absolute right-6 text-white text-3xl">›</button>}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
        {/* Images */}
        <div className="lg:col-span-7 space-y-6">
          <div className="group relative w-full max-w-full lg:max-w-[600px] aspect-square max-h-[80vh] mx-auto rounded-[2rem] overflow-hidden bg-gray-50 cursor-zoom-in transition-all duration-500" onClick={() => setIsFullScreen(true)}>
            <MyImage src={mainImage} alt={product.name} className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110" />
            {images.length > 1 && <button onClick={(e) => { e.stopPropagation(); setCurrentImage((i) => (i === 0 ? images.length - 1 : i - 1)); }} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur p-2 rounded-full shadow hover:bg-white">‹</button>}
            {images.length > 1 && <button onClick={(e) => { e.stopPropagation(); setCurrentImage((i) => (i === images.length - 1 ? 0 : i + 1)); }} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur p-2 rounded-full shadow hover:bg-white">›</button>}
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {images.map((img: string, i: number) => (
              <button key={i} onClick={() => setCurrentImage(i)} className={`w-24 h-24 flex-shrink-0 rounded-2xl border-2 transition-all duration-300 overflow-hidden ${currentImage === i ? "border-black scale-95" : "border-transparent opacity-60 hover:opacity-100"}`}>
                <MyImage src={img} alt="Thumbnail" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 space-y-8">
            <header className="space-y-4">
              <div className="flex items-center gap-2 text-amber-600 font-bold text-[10px] uppercase tracking-widest"><ShieldCheck size={14} /> Premium Quality</div>
              <h1 className="text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>
              <div className="flex items-center gap-4">
                {reviewStats.total > 0 && <span className="flex items-center gap-1 bg-amber-400 text-black px-2 py-1 rounded text-xs font-bold">{reviewStats.average} <Star size={12} fill="black" /></span>}
                <span className="text-xs text-gray-400">{reviewStats.total > 0 ? `${reviewStats.total} reviews` : "No reviews yet"}</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">₹{product.price.toLocaleString()}</p>
            </header>

            {/* ── COMBO OFFER BANNERS ── */}
            {applicableOffers.length > 0 && (
              <div className="space-y-3">
                {applicableOffers.map((offer) => (
                  <ComboOfferBanner key={offer._id} offer={offer} currentQty={totalQtyWithCurrent} />
                ))}
              </div>
            )}

            {/* Color */}
            {variants.length > 0 && (
              <section>
                <p className="text-[11px] font-black uppercase text-gray-400 tracking-widest mb-4">Select Color</p>
                <div className="flex flex-wrap gap-3">
                  {variants.map((variant: any) => {
                    const isSelected = selectedColor === variant.color;
                    return (
                      <button key={variant.color} onClick={() => { setSelectedColor(variant.color); setSelectedSize(""); setCurrentImage(0); setQuantity(1); }}
                        className={`px-5 h-12 rounded-xl border-2 font-bold transition-all duration-300 ${isSelected ? "bg-black text-white border-black scale-95" : "bg-white border-gray-200 hover:border-black hover:scale-95"}`}>
                        {variant.color}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Size */}
            <section>
              <p className="text-[11px] font-black uppercase text-gray-400 tracking-widest mb-4">Select Size</p>
              {selectedSize && <p className={`text-xs mt-3 ${remainingStock > 0 ? "text-green-600" : "text-red-500"}`}>{remainingStock > 0 ? `${remainingStock} items left` : "Out of stock"}</p>}
              <div className="flex flex-wrap gap-3">
                {sizes.map((item: any) => {
                  const isOutOfStock = item.stock === 0;
                  const isSelected = selectedSize === item.size;
                  return (
                    <button key={item.size} disabled={isOutOfStock} onClick={() => setSelectedSize(item.size)}
                      className={`h-14 min-w-[3.5rem] px-4 rounded-xl border-2 font-bold transition-all relative ${isSelected ? "bg-black text-white border-black" : isOutOfStock ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed" : "bg-white border-gray-100 hover:border-black text-black"}`}>
                      {item.size}
                      {isOutOfStock && <div className="absolute inset-0 flex items-center justify-center"><div className="w-full h-[1px] bg-gray-300 rotate-[145deg]" /></div>}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Add to cart */}
            <section className="space-y-4">
              <div className="flex gap-4 h-16">
                <div className="flex items-center border-2 border-gray-100 rounded-2xl bg-gray-50/50">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-12 h-full flex items-center justify-center hover:text-amber-600 font-bold text-xl">-</button>
                  <span className="w-8 text-center font-bold">{quantity}</span>
                  <button onClick={() => remainingStock > 0 && setQuantity((q) => Math.min(q + 1, remainingStock))} disabled={quantity >= remainingStock} className="w-12 h-full flex items-center justify-center hover:text-amber-600 disabled:opacity-20 font-bold text-xl">+</button>
                </div>
                <button onClick={handleAddToCart} disabled={!selectedSize || (variants.length > 0 && !selectedColor) || remainingStock === 0}
                  className={`flex-1 rounded-2xl font-bold tracking-widest flex items-center justify-center gap-3 transition-all duration-300 ${!selectedSize || remainingStock === 0 ? "bg-gray-100 text-gray-400" : "bg-black text-white hover:bg-neutral-800 shadow-lg hover:shadow-xl active:scale-95"}`}>
                  <ShoppingBag size={20} />
                  {!selectedSize ? "SELECT SIZE" : remainingStock === 0 ? "OUT OF STOCK" : quantity > remainingStock ? "EXCEEDS STOCK" : "ADD TO CART"}
                </button>
              </div>
            </section>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-gray-50/50 border border-gray-100"><Truck size={18} className="text-gray-400" /><span className="text-[10px] font-bold uppercase leading-tight">Fast<br />Delivery</span></div>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-gray-50/50 border border-gray-100"><RotateCcw size={18} className="text-gray-400" /><span className="text-[10px] font-bold uppercase leading-tight">7-Day<br />Returns</span></div>
            </div>

            <Accordion title="Product Details" defaultOpen>
              <div className="space-y-3">
                {product.description && (<><p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Description</p><p className="text-sm text-gray-600 leading-relaxed">{product.description}</p></>)}
                {details.length > 0 && (<><p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 pt-2">Key Features</p><ul className="grid gap-2">{details.map((d: string, i: number) => (<li key={i} className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5" />{d}</li>))}</ul></>)}
              </div>
            </Accordion>

            <Accordion title="Customer Reviews">
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                  <p className="font-bold text-[10px] uppercase tracking-widest text-gray-400">{isEditing ? "Edit your review" : "Rate this product"}</p>
                  <div className="flex gap-2">{[1,2,3,4,5].map((star) => (<button key={star} onClick={() => setReviewRating(star)} className="transition-transform hover:scale-110"><Star size={28} fill={star <= reviewRating ? "#FFD700" : "none"} stroke={star <= reviewRating ? "#FFD700" : "#D1D5DB"} /></button>))}</div>
                  <textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="Write your thoughts..." className="w-full p-4 border-0 rounded-xl text-sm focus:ring-2 focus:ring-amber-400 min-h-[100px] outline-none" />
                  <button onClick={handleSubmitReview} disabled={submittingReview} className="w-full bg-black text-white py-4 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition-colors disabled:bg-gray-200">{submittingReview ? "Saving..." : isEditing ? "Update Review" : "Submit Review"}</button>
                  {isEditing && <button onClick={() => { setIsEditing(false); setReviewRating(0); setReviewComment(""); }} className="w-full text-xs font-bold text-gray-400 uppercase tracking-widest">Cancel Edit</button>}
                </div>
                <div className="space-y-4">
                  {reviews.length === 0 ? <div className="text-center py-6 text-gray-400 italic">No reviews yet.</div> : reviews.map((r: any, i: number) => (
                    <div key={r._id || i} className="space-y-2 pb-6 border-b border-gray-50 hover:bg-gray-50/40 p-3 rounded-xl transition-all">
                      <div className="flex gap-1">{[...Array(5)].map((_, index) => (<Star key={index} size={14} fill={index < r.rating ? "#FFD700" : "none"} stroke={index < r.rating ? "#FFD700" : "#E5E7EB"} />))}</div>
                      <p className="text-sm font-bold text-gray-900">{r.name || r.user?.name || "Anonymous User"}</p>
                      <p className="text-sm text-gray-600 leading-relaxed">{r.comment}</p>
                      {user && (r.user?._id === user._id || r.user === user._id) && (
                        <div className="flex gap-4 mt-2">
                          <button onClick={() => { setReviewRating(r.rating); setReviewComment(r.comment); setIsEditing(true); window.scrollTo({ top: 500, behavior: "smooth" }); }} className="text-xs text-amber-600 font-bold">Edit Review</button>
                          <button onClick={() => { setReviewToDelete(r._id); setDeleteReviewModal(true); }} className="text-xs text-red-500 font-bold">Delete Review</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Accordion>
          </div>
        </div>
      </div>

      {deleteReviewModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[380px] shadow-xl">
            <h2 className="text-lg font-bold mb-2">Delete Review?</h2>
            <p className="text-gray-600 mb-6 text-sm">Are you sure you want to delete your review?</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteReviewModal(false)} className="px-4 py-2 rounded-lg border">Cancel</button>
              <button onClick={() => { handleDeleteReview(); setDeleteReviewModal(false); }} className="px-4 py-2 bg-red-600 text-white rounded-lg">Delete</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
