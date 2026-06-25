export const applyCoupon = (coupon, cartTotal) => {
  if (!coupon || !coupon.isActive) {
    return { discount: 0, message: "Invalid coupon" };
  }

  if (new Date(coupon.expiryDate) < new Date()) {
    return { discount: 0, message: "Coupon expired" };
  }

  // 🔥 find best applicable tier
  let bestTier = null;

  for (let tier of coupon.tiers) {
    if (cartTotal >= tier.minAmount) {
      if (!bestTier || tier.minAmount > bestTier.minAmount) {
        bestTier = tier;
      }
    }
  }

  if (!bestTier) {
    return { discount: 0, message: "Order amount too low" };
  }

  const discount = (cartTotal * bestTier.discountPercent) / 100;

  return {
    discount,
    percent: bestTier.discountPercent,
    message: `${bestTier.discountPercent}% discount applied`,
  };
};