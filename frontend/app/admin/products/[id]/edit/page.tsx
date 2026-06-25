"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2, Plus, ArrowLeft, Save, Loader2, X } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "${process.env.NEXT_PUBLIC_API_URL}";

interface SizeItem {
  size: string;
  stock: number;
}

interface Variant {
  color: string;
  images: string[];
  sizes: SizeItem[];
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [activeVariantTab, setActiveVariantTab] = useState(0);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    categorySlug: "",
    gender: "men",
    price: 0,
    description: "",
    details: "", // 🔥 ADD THIS
    slug: "",
    isNew: false,
  });

  const [originalProduct, setOriginalProduct] = useState<any>(null);

  const [variants, setVariants] = useState<Variant[]>([]);

  const generateSlug = (text: string) =>
    text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API}/products/id/${id}`);

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Product not found");
        }

        const data = await res.json();
        const product = data.data || data;

        setFormData({
          name: product.name || "",
          category: product.category || "",
          categorySlug: product.categorySlug || "",
          gender: product.gender || "men",
          price: product.price || 0,
          description: product.description || "",
          details: (product.details || []).join("\n"), // 🔥 IMPORTANT
          slug: product.slug || "",
          isNew: product.isNew || false,
        });

        setVariants(product.variants || []);
        setOriginalProduct(product);
      } catch (err) {
        toast.error("Error loading product");
        router.push("/admin/products");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id, router]);

  const handleDiscard = () => {
    if (!confirm("Discard all changes?")) return;

    toast("Changes discarded");

    setTimeout(() => {
      router.push("/admin/products");
    }, 500);
  };
  // --- VARIANT LOGIC ---

  const addVariant = () => {
    const newVariant = {
      color: "New Color",
      images: [],
      sizes: [{ size: "M", stock: 0 }],
    };
    setVariants([...variants, newVariant]);
    setActiveVariantTab(variants.length);
  };

  const removeVariant = (index: number) => {
    if (variants.length === 1) {
      toast.error("At least one variant required");
      return;
    }

    const filtered = variants.filter((_, i) => i !== index);
    setVariants(filtered);
  };

  const updateVariantColor = (index: number, color: string) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], color };
    setVariants(updated);
  };

  // --- SIZE LOGIC ---

  const addSize = (vIndex: number) => {
    const updated = [...variants];
    updated[vIndex] = {
      ...updated[vIndex],
      sizes: [...updated[vIndex].sizes, { size: "", stock: 0 }],
    };
    setVariants(updated);
  };

  const updateSize = (
    vIndex: number,
    sIndex: number,
    field: keyof SizeItem,
    value: any,
  ) => {
    const updated = [...variants];
    const updatedSizes = [...updated[vIndex].sizes];
    updatedSizes[sIndex] = { ...updatedSizes[sIndex], [field]: value };
    updated[vIndex] = { ...updated[vIndex], sizes: updatedSizes };
    setVariants(updated);
  };

  const removeSize = (vIndex: number, sIndex: number) => {
    const updated = [...variants];
    updated[vIndex].sizes = updated[vIndex].sizes.filter(
      (_, i) => i !== sIndex,
    );
    setVariants(updated);
  };

  const uploadImage = async (file: File, vIndex: number) => {
    try {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be under 5MB");
        return;
      }

      const formData = new FormData();
      formData.append("image", file);
      const stored = localStorage.getItem("userInfo");
      const token = stored ? JSON.parse(stored).token : null;
      const res = await fetch(`${API}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!data?.url) throw new Error("Upload failed");

      const updated = [...variants];
      setVariants((prev) =>
        prev.map((v, i) =>
          i === vIndex ? { ...v, images: [...v.images, data.url] } : v,
        ),
      );

      toast.success("Image uploaded");
    } catch {
      toast.error("Image upload failed");
    }
  };

  const removeImage = (vIndex: number, imgIndex: number) => {
    const updated = [...variants];
    updated[vIndex].images = updated[vIndex].images.filter(
      (_, i) => i !== imgIndex,
    );
    setVariants(updated);
  };

  const replaceImage = async (file: File, vIndex: number, imgIndex: number) => {
    try {
      const formData = new FormData();
      formData.append("image", file);

      const stored = localStorage.getItem("userInfo");
      const token = stored ? JSON.parse(stored).token : null;

      const res = await fetch(`${API}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      const updated = [...variants];
      if (!data?.url) throw new Error("Upload failed");

      updated[vIndex].images[imgIndex] = data.url;
      setVariants(updated);

      toast.success("Image replaced");
    } catch {
      toast.error("Replace failed");
    }
  };
  // --- API ACTIONS ---

  const handleSubmit = async () => {
    setSaving(true);
    if (!formData.name || !formData.category || formData.price <= 0) {
      toast.error("Please fill all required fields");
      setSaving(false);
      return;
    }
    const stored = localStorage.getItem("userInfo");
    const token = stored ? JSON.parse(stored).token : null;
    if (!token) {
      toast.error("Unauthorized");
      router.push("/admin/login");
      return;
    }
    if (variants.length === 0) {
      toast.error("Product must have at least one variant");
      setSaving(false);
      return;
    }
    try {
      const res = await fetch(`${API}/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
  ...formData,

  // 🔥 IMPORTANT FIX
  details: formData.details
    .split("\n")
    .map((d: string) => d.trim())
    .filter(Boolean),

  variants,
}),
      });
      if (!res.ok) throw new Error();
      toast.success("Product updated successfully");

      setTimeout(() => {
        router.push("/admin/products");
      }, 800);
      router.refresh();
    } catch {
      toast.error("Failed to update product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const stored = localStorage.getItem("userInfo");
    const token = stored ? JSON.parse(stored).token : null;
    try {
      await fetch(`${API}/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Product deleted");
      router.push("/admin/products");
    } catch {
      toast.error("Delete failed");
    }
  };

  if (loading)
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 animate-pulse">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <p className="text-gray-500 font-medium">Fetching product data...</p>
      </div>
    );
  const totalStock = variants.reduce(
    (acc, v) => acc + v.sizes.reduce((a, s) => a + s.stock, 0),
    0,
  );
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-24">
      <div className="max-w-6xl mx-auto">
        {/* TOP BAR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-white rounded-full transition-all border border-transparent hover:border-gray-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Edit Product
              </h1>
              <p className="text-sm text-slate-500">ID: {id}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setDeleteModal(true)}
              className="flex items-center gap-2 px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors font-medium"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
            <button
              onClick={handleDiscard}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
            >
              <X className="w-4 h-4" />
              Discard
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-all shadow-lg shadow-slate-200 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Changes
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT COLUMN: MAIN INFO */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-semibold mb-4 border-b pb-2">
                General Information
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">
                    Product Name
                  </label>
                  <input
                    className="w-full mt-1 border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: e.target.value,
                        slug: generateSlug(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    placeholder={`Enter product details (one per line)
Example:
Stretch Fabric
Slim Fit
Lightweight`}
                    value={formData.details}
                    onChange={(e) =>
                      setFormData({ ...formData, details: e.target.value })
                    }
                    className="w-full mt-2 border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {/* NEW ARRIVAL TOGGLE */}
                  <div className="mt-4 flex items-center justify-between bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                        New Arrival
                      </p>
                      <p className="text-xs text-slate-500">
                        Show “NEW” badge on product
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, isNew: !formData.isNew })
                      }
                      className={`relative w-14 h-7 rounded-full transition-all duration-300 ${
                        formData.isNew ? "bg-blue-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 ${
                          formData.isNew ? "right-1" : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="w-full mt-1 border border-slate-200 p-3 rounded-xl"
                      value={formData.price}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormData({
                          ...formData,
                          price: value === "" ? 0 : parseInt(value),
                        });
                      }}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Category
                    </label>
                    <input
                      className="w-full mt-1 border border-slate-200 p-3 rounded-xl"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Gender
                    </label>
                    <select
                      className="w-full mt-1 border border-slate-200 p-3 rounded-xl bg-white"
                      value={formData.gender}
                      onChange={(e) =>
                        setFormData({ ...formData, gender: e.target.value })
                      }
                    >
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                      <option value="unisex">Unisex</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>

            {/* VARIANTS SECTION */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-lg font-semibold">Inventory Variants</h2>
                <button
                  onClick={addVariant}
                  className="flex items-center gap-1 text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full font-bold hover:bg-blue-100 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Variant
                </button>
              </div>

              {/* Variant Tabs */}
              <div className="flex border-b overflow-x-auto bg-slate-50/50 px-2">
                {variants.map((v, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveVariantTab(idx)}
                    className={`px-6 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${activeVariantTab === idx ? "border-blue-600 text-blue-600 bg-white" : "border-transparent text-slate-500 hover:text-slate-700"}`}
                  >
                    {v.color || `Variant ${idx + 1}`}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {variants.length > 0 ? (
                  <div className="animate-in fade-in duration-300">
                    <div className="flex gap-4 items-end mb-6">
                      <div className="flex-1">
                        <label className="text-xs font-bold text-slate-500 uppercase">
                          Color Theme Name
                        </label>
                        <input
                          className="w-full mt-1 border border-slate-200 p-2 rounded-lg"
                          value={variants[activeVariantTab].color}
                          onChange={(e) =>
                            updateVariantColor(activeVariantTab, e.target.value)
                          }
                        />
                      </div>
                      <button
                        onClick={() => removeVariant(activeVariantTab)}
                        className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg border border-red-100"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    {/* IMAGE MANAGEMENT */}
                    <div className="mb-6">
                      <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">
                        Product Images
                      </label>

                      <div className="grid grid-cols-3 gap-3">
                        {variants[activeVariantTab].images.map(
                          (img, imgIdx) => (
                            <div
                              key={imgIdx}
                              className="relative group border rounded-lg overflow-hidden"
                            >
                              <img
                                src={img}
                                alt="Variant image"
                                className="w-full h-24 object-cover"
                              />

                              {/* Delete */}
                              <button
                                onClick={() =>
                                  removeImage(activeVariantTab, imgIdx)
                                }
                                className="absolute top-1 right-1 bg-white p-1 rounded opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </button>

                              {/* Replace */}
                              <label className="absolute bottom-1 right-1 bg-white p-1 rounded opacity-0 group-hover:opacity-100 cursor-pointer">
                                <input
                                  type="file"
                                  hidden
                                  onChange={(e) =>
                                    e.target.files &&
                                    replaceImage(
                                      e.target.files[0],
                                      activeVariantTab,
                                      imgIdx,
                                    )
                                  }
                                />
                                <Plus className="w-4 h-4 text-blue-600" />
                              </label>
                            </div>
                          ),
                        )}

                        {/* Upload new */}
                        <label className="border-dashed border-2 border-slate-200 flex items-center justify-center h-24 rounded-lg cursor-pointer hover:border-blue-400">
                          <input
                            type="file"
                            hidden
                            onChange={(e) =>
                              e.target.files &&
                              uploadImage(e.target.files[0], activeVariantTab)
                            }
                          />
                          <Plus className="w-6 h-6 text-slate-400" />
                        </label>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="grid grid-cols-12 gap-2 text-[10px] font-black text-slate-400 uppercase px-2">
                        <div className="col-span-5">Size Label</div>
                        <div className="col-span-5">Stock Quantity</div>
                      </div>
                      {variants[activeVariantTab].sizes.map((s, sIdx) => (
                        <div
                          key={sIdx}
                          className="grid grid-cols-12 gap-2 items-center group"
                        >
                          <input
                            className="col-span-5 border border-slate-200 p-2 rounded-lg text-sm focus:border-blue-400 outline-none"
                            placeholder="e.g. XL"
                            value={s.size}
                            onChange={(e) =>
                              updateSize(
                                activeVariantTab,
                                sIdx,
                                "size",
                                e.target.value,
                              )
                            }
                          />
                          <input
                            type="number"
                            className="col-span-5 border border-slate-200 p-2 rounded-lg text-sm focus:border-blue-400 outline-none"
                            value={s.stock}
                            onChange={(e) =>
                              updateSize(
                                activeVariantTab,
                                sIdx,
                                "stock",
                                Number(e.target.value),
                              )
                            }
                          />
                          <button
                            onClick={() => removeSize(activeVariantTab, sIdx)}
                            className="col-span-2 flex justify-center text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => addSize(activeVariantTab)}
                        className="mt-2 text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline"
                      >
                        <Plus className="w-3 h-3" /> Add Size Row
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    No variants added. Click "Add Variant" to start.
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: PREVIEW & MEDIA */}
          <div className="space-y-6">
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Live Preview</h2>
              <div className="aspect-square bg-slate-100 rounded-xl mb-4 overflow-hidden border border-slate-100">
                {variants.length > 0 &&
                variants[activeVariantTab]?.images?.[0] ? (
                  <img
                    src={variants[activeVariantTab].images[0]}
                    alt="Product"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                    No images uploaded
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Active Color</span>
                  <span className="font-bold">
                    {variants[activeVariantTab]?.color || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Total Available Stock</span>
                  <span className="font-bold text-blue-600">
                    {totalStock} Units
                  </span>
                </div>
              </div>
            </section>

            <section className="bg-blue-600 p-6 rounded-2xl shadow-xl shadow-blue-100 text-white">
              <h3 className="font-bold mb-1 italic">Pro Tip</h3>
              <p className="text-sm text-blue-100 opacity-90">
                Keep slugs descriptive for better SEO. The price is currently
                set to ₹{formData.price}.
              </p>
            </section>
          </div>
        </div>

        {/* DELETE CONFIRMATION MODAL */}
        {deleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl scale-in-center">
              <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">
                Permanently delete?
              </h2>
              <p className="text-center text-slate-500 mb-8">
                This action cannot be undone. This will remove all variants and
                stock data for this product.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteModal(false)}
                  className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
