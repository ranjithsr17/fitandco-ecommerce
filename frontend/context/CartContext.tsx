  "use client";

  import {
    createContext,
    useContext,
    useState,
    ReactNode,
    useEffect,
    useCallback,
  } from "react";
  import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

  export type CartItem = {
    _id?: string;
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;

    variant: {
      color: string;
      size: string;
    };

    maxStock: number;
  };

  type CartContextType = {
    cart: CartItem[];
    loading: boolean;
    addToCart: (item: CartItem) => Promise<void>;
    removeFromCart: (_id: string) => Promise<void>;
    increaseQty: (_id: string) => Promise<void>;
    decreaseQty: (_id: string) => Promise<void>;
    clearCart: () => Promise<void>;
    subtotal: number;
  };

  const CartContext = createContext<CartContextType | null>(null);
  const API = process.env.NEXT_PUBLIC_API_URL;

  export function CartProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const { token } = useAuth();

    // ================= FETCH CART =================
    const fetchCart = useCallback(async () => {
      if (!token) {
        setCart([]);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API}/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch cart");

        const response = await res.json();
        const data = Array.isArray(response?.data) ? response.data : [];

        const formatted: CartItem[] = data.map((item: any) => {
          const variants = Array.isArray(item.product?.variants)
            ? item.product.variants
            : [];

          // variant stored like "Black-M"
          const color = item.variant?.color || "";
  const size = item.variant?.size || "";

          const activeVariant = variants.find((v: any) => v.color === color);

          const sizes = activeVariant?.sizes || [];

          const stock = sizes.find((i: any) => i.size === size)?.stock ?? 0;

          const image = activeVariant?.images?.[0] ?? "/placeholder.png";

    return {
  _id: item._id,
  id: item.product?._id ?? "",
  name: item.product?.name ?? "Product",
  price: item.product?.price ?? 0,
  image: item.product?.image ?? "/placeholder.png",
  quantity: item.quantity ?? 1,
  variant: {
    color: item.variant.color,
    size: item.variant.size,
  },
  maxStock: item.maxStock ?? 0, // 🔥 now comes from backend
};
        });

        setCart(formatted);
      } catch (err) {
        console.error("Cart load error:", err);
        setCart([]);
      } finally {
        setLoading(false);
      }
    }, [token]);

    useEffect(() => {
      fetchCart();
    }, [fetchCart]);

    // ================= ADD =================
    const addToCart = async (item: CartItem) => {
    if (!token) {
    toast.error("Please login to add items to cart");
      return;
    }

    try {
      const res = await fetch(`${API}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: item.id,
          quantity: item.quantity,
          variant: {
            color: item.variant.color,
            size: item.variant.size,
          },
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        console.log("Backend error:", error);
        return;
      }

      await fetchCart();
    } catch (err) {
      console.error("Add to cart failed:", err);
    }
  };

    // ================= REMOVE =================
    const removeFromCart = async (_id: string) => {
  if (!token) return;

  try {
    const res = await fetch(`${API}/cart/${_id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const error = await res.json();
      console.log("Remove error:", error);
      return;
    }

    await fetchCart();
  } catch (err) {
    console.error("Remove failed:", err);
  }
};
    // ================= INCREASE =================
    const increaseQty = async (_id: string) => {
  if (!token) return;

  const item = cart.find((i) => i._id === _id);
  console.log("Item:", item);                // 👈 HERE
  console.log("Quantity:", item?.quantity); // 👈 HERE
  console.log("MaxStock:", item?.maxStock); 
  if (!item) return;

  if (item.quantity >= item.maxStock) return;

  try {
    const res = await fetch(`${API}/cart/${_id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        quantity: item.quantity + 1,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.log("Increase error:", data);
      return;
    }

    await fetchCart();
  } catch (err) {
    console.error("Increase failed:", err);
  }
};

    // ================= DECREASE =================
    const decreaseQty = async (_id: string) => {
  if (!token) return;

  const item = cart.find((i) => i._id === _id);
  if (!item || item.quantity <= 1) return;

  const newQty = item.quantity - 1;

  try {
    const res = await fetch(`${API}/cart/${_id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity: newQty }),
    });

    if (!res.ok) {
      const error = await res.json();
      console.log("Decrease error:", error);
      return;
    }

    await fetchCart();
  } catch (err) {
    console.error("Decrease failed:", err);
  }
};

    // ================= CLEAR =================
    const clearCart = async () => {
      if (!token) return;

      try {
        await Promise.all(
          cart.map((item) =>
            fetch(`${API}/cart/${item._id}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            }),
          ),
        );

        setCart([]);
      } catch (err) {
        console.error("Clear failed:", err);
        fetchCart();
      }
    };

    const subtotal = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    return (
      <CartContext.Provider
        value={{
          cart,
          loading,
          addToCart,
          removeFromCart,
          increaseQty,
          decreaseQty,
          clearCart,
          subtotal,
        }}
      >
        {children}
      </CartContext.Provider>
    );
  }

  export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used inside CartProvider");
    return ctx;
  }
