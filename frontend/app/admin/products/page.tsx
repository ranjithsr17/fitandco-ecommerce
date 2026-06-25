"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";

const API = process.env.NEXT_PUBLIC_API_URL || "${process.env.NEXT_PUBLIC_API_URL}";

const AdminProductsPage = () => {
  const router = useRouter();

  const [products, setProducts] = useState<any[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);

  const itemsPerPage = 10;

  /* ==============================
      AUTH CHECK
  ============================== */
  useEffect(() => {
    const stored = localStorage.getItem("userInfo");
    if (!stored) {
      router.replace("/account/login");
      return;
    }

    const userInfo = JSON.parse(stored);
    if (!userInfo?.token || userInfo.user?.role?.toLowerCase() !== "admin") {
      router.replace("/");
      return;
    }

    setAuthorized(true);
  }, [router]);

  /* ==============================
      FETCH PRODUCTS
  ============================== */
  useEffect(() => {
    if (!authorized) return;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API}/products`);
        if (!res.ok) throw new Error("Failed to fetch products");

        const response = await res.json();
        const data =
          response.data ||
          response.products ||
          (Array.isArray(response) ? response : []);

        setProducts(Array.isArray(data) ? data : []);
      } catch (err: any) {
        console.error("Fetch error:", err);
        setError("Failed to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [authorized]);

  /* ==============================
      FILTER
  ============================== */
  const filteredProducts = products.filter((p) => {
    if (filter === "all") return true;
    return p.gender?.toLowerCase() === filter.toLowerCase();
  });

  /* ==============================
      PAGINATION
  ============================== */
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage),
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  /* ==============================
      LOADING / AUTH UI
  ============================== */
  if (!authorized) {
    return (
      <div className="p-20 text-center font-bold text-gray-400 uppercase tracking-widest">
        Verifying Admin Session...
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-20 text-center font-bold text-gray-400 uppercase tracking-widest animate-pulse">
        Fetching Products...
      </div>
    );
  }

  /* ==============================
    DELETE PRODUCT
============================== */
  const handleDelete = async (productId: string) => {
    const stored = localStorage.getItem("userInfo");
    if (!stored) return;

    const userInfo = JSON.parse(stored);
    const token = userInfo?.token;

    try {
      const res = await fetch(`${API}/products/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || "Failed to delete product");
        return;
      }

      // Remove deleted product from UI instantly
      setProducts((prev) => prev.filter((p) => p._id !== productId));
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  /* ==============================
      MAIN UI
  ============================== */
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">
              Catalog Management
            </h1>
            <p className="text-gray-500 font-medium">
              Viewing {filteredProducts.length} items in Indian Rupees (₹)
            </p>
          </div>

          <Link
            href="/admin/products/create"
            className="bg-black text-white px-8 py-4 rounded-2xl font-black shadow-lg hover:bg-gray-800 transition transform active:scale-95 text-center"
          >
            + ADD NEW PRODUCT
          </Link>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl font-semibold">
            {error}
          </div>
        )}

        {/* FILTER */}
        <div className="flex gap-2 mb-8 bg-white p-2 rounded-2xl shadow-sm border border-gray-100 w-fit">
          {["all", "men", "women"].map((tab) => (
            <button
              key={tab}
              onClick={() => handleFilterChange(tab)}
              className={`px-8 py-2 rounded-xl text-sm font-bold capitalize transition ${
                filter === tab
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden">
          {filteredProducts.length === 0 ? (
            <div className="p-32 text-center text-gray-400 font-bold uppercase tracking-widest">
              No items found.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest">
                        Product
                      </th>
                      <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest">
                        Category
                      </th>
                      <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest">
                        Price
                      </th>
                      <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest">
                        Stock
                      </th>
                      <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-50">
                    {paginatedProducts.map((product) => {
                      const firstVariant = product.variants?.[0];
                      const imageSrc =
                        product?.variants?.[0]?.images?.length > 0
                          ? product.variants[0].images[0]
                          : "https://via.placeholder.com/150?text=No+Image";

                      return (
                        <tr
                          key={product._id || product.slug || Math.random()}
                          className="hover:bg-gray-50 transition"
                        >
                          <td className="p-6">
                            <div className="flex items-center gap-4">
                              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 border flex-shrink-0">
                                <img
                                  src={imageSrc}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.src =
                                      "https://via.placeholder.com/150?text=No+Image";
                                  }}
                                />
                              </div>
                              <div>
                                <p className="font-bold text-gray-900">
                                  {product.name}
                                </p>
                                <p className="text-[10px] text-gray-400 font-mono mt-1 uppercase">
                                  {product.variants?.length || 0} Colors
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="p-6">
                            <span className="px-3 py-1 bg-white border border-gray-200 text-gray-600 rounded-lg text-[10px] font-black uppercase">
                              {product.category || "—"}
                            </span>
                          </td>

                          <td className="p-6 font-black text-gray-900 text-lg">
                            ₹
                            {Number(product.price || 0).toLocaleString("en-IN")}
                          </td>

                          <td className="p-6">
                            {product.variants?.map(
                              (variant: any, vIdx: number) => (
                                <div key={vIdx} className="mb-3">
                                  <span className="text-[9px] font-black text-indigo-500 uppercase block">
                                    {variant.color}
                                  </span>

                                  {variant.sizes?.length > 0 ? (
                                    <div className="flex flex-wrap gap-2 mt-1">
                                      {variant.sizes.map(
                                        (inv: any, idx: number) => (
                                          <div
                                            key={`${vIdx}-${idx}`}
                                            className="bg-white px-2 py-1 rounded-md border flex items-center gap-1"
                                          >
                                            <span className="text-[10px] font-bold text-gray-400 uppercase">
                                              {inv.size}:
                                            </span>
                                            <span
                                              className={`text-xs font-black ${
                                                Number(inv.stock) > 0
                                                  ? "text-green-600"
                                                  : "text-red-500"
                                              }`}
                                            >
                                              {inv.stock}
                                            </span>
                                          </div>
                                        ),
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-gray-400">
                                      No sizes
                                    </span>
                                  )}
                                </div>
                              ),
                            )}
                          </td>

                          <td className="p-6 text-right space-x-2">
                            <Link
                              href={`/admin/products/${product._id}/edit`}
                              className="inline-block bg-gray-100 hover:bg-indigo-600 hover:text-white text-gray-900 px-4 py-2 rounded-xl font-black text-[10px] uppercase transition"
                            >
                              Edit
                            </Link>

                            <button
                              onClick={() => setDeleteProductId(product._id)}
                              className="inline-flex items-center justify-center bg-red-50 hover:bg-red-600 hover:text-white text-red-600 p-3 rounded-xl transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              <div className="bg-gray-50 p-6 border-t border-gray-100 flex items-center justify-between">
                <div className="text-sm text-gray-600 font-medium">
                  Showing {startIndex + 1}–
                  {Math.min(startIndex + itemsPerPage, filteredProducts.length)}{" "}
                  of {filteredProducts.length}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white border rounded-lg text-sm font-bold disabled:opacity-50"
                  >
                    ← Prev
                  </button>

                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 bg-white border rounded-lg text-sm font-bold disabled:opacity-50"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {deleteProductId && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white rounded-2xl p-6 w-[400px] shadow-xl">

      <h2 className="text-lg font-bold mb-2">
        Delete Product?
      </h2>

      <p className="text-gray-600 mb-6 text-sm">
        Are you sure you want to delete this product? This action cannot be undone.
      </p>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => setDeleteProductId(null)}
          className="px-4 py-2 rounded-lg border"
        >
          Cancel
        </button>

        <button
          onClick={() => {
            handleDelete(deleteProductId);
            setDeleteProductId(null);
          }}
          className="px-4 py-2 bg-red-600 text-white rounded-lg"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default AdminProductsPage;
