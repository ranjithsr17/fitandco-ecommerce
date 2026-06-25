import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL;

export interface ComboOffer {
  _id: string;
  title: string;
  buyQty: number;
  rewardType: "free_units" | "flat_off";
  getQty: number;
  flatDiscount: number;
  scope: "store" | "products" | "categories";
  applicableProducts: { _id: string; name: string }[];
  applicableCategories: string[];
  isActive: boolean;
  expiryDate: string;
}

/**
 * Checks whether a combo offer applies to a given product.
 * Pass productId and categorySlug from the product data.
 */
export function offerAppliesToProduct(
  offer: ComboOffer,
  productId: string,
  categorySlug: string
): boolean {
  if (offer.scope === "store") return true;
  if (offer.scope === "products")
    return offer.applicableProducts.some((p) => p._id === productId);
  if (offer.scope === "categories")
    return offer.applicableCategories.includes(categorySlug?.toLowerCase());
  return false;
}

/**
 * Checks whether a combo offer applies to any item in the cart.
 * cartItems should have { id, categorySlug } fields.
 */
export function offerAppliesToCart(
  offer: ComboOffer,
  cartItems: { id: string; categorySlug?: string }[]
): boolean {
  if (offer.scope === "store") return true;
  if (offer.scope === "products")
    return cartItems.some((item) =>
      offer.applicableProducts.some((p) => p._id === item.id)
    );
  if (offer.scope === "categories")
    return cartItems.some((item) =>
      offer.applicableCategories.includes(item.categorySlug?.toLowerCase() ?? "")
    );
  return false;
}

/**
 * Given a set of qualifying cart items and an offer,
 * compute the discount amount to subtract from the order total.
 *
 * For flat_off: apply flatDiscount once when total qualifying qty >= buyQty.
 * For free_units: discount = (getQty × unit price) per qualifying set.
 */
export function computeComboDiscount(
  offer: ComboOffer,
  qualifyingItems: { price: number; quantity: number }[]
): number {
  const totalQty = qualifyingItems.reduce((s, i) => s + i.quantity, 0);
  if (totalQty < offer.buyQty) return 0;

  if (offer.rewardType === "flat_off") {
    // Apply flat discount for each full set of buyQty
    const sets = Math.floor(totalQty / offer.buyQty);
    return sets * offer.flatDiscount;
  }

  if (offer.rewardType === "free_units") {
    // Cheapest qualifying price per free unit
    const avgPrice =
      qualifyingItems.reduce((s, i) => s + i.price * i.quantity, 0) /
      totalQty;
    const sets = Math.floor(totalQty / offer.buyQty);
    return Math.round(sets * offer.getQty * avgPrice);
  }

  return 0;
}

/** Fetch all active combo offers once and cache in module scope. */
let _cache: ComboOffer[] | null = null;

export function useComboOffers() {
  const [offers, setOffers] = useState<ComboOffer[]>(_cache ?? []);
  const [loading, setLoading] = useState(!_cache);

  useEffect(() => {
    if (_cache) return;
    fetch(`${API}/combo-offers/active`)
      .then((r) => r.json())
      .then((d) => {
        _cache = d.data ?? [];
        setOffers(_cache!);
      })
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, []);

  return { offers, loading };
}
