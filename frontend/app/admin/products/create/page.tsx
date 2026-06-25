"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  PackagePlus,
  Loader2,
  Info,
  ImageIcon,
  Trash2,
  Plus,
  Box,
  Palette,
  LayoutGrid,
} from "lucide-react";
import toast from "react-hot-toast";

// API constant defined outside to ensure stable reference
const API = process.env.NEXT_PUBLIC_API_URL || "${process.env.NEXT_PUBLIC_API_URL}";

export default function CreateProduct() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<any>({
  name: "",
  category: "",
  categorySlug: "",
  gender: "men",
  price: 0,
  description: "",
  details: "", // 🔥 ADD THIS
  variants: [
    {
      color: "",
      images: [],
      sizes: [{ size: "", stock: 0 }],
    },
  ],
  isNew: false,
  slug: "",
});

  /* ===============================
        VARIANT HANDLERS (FIXED MUTATIONS)
    =============================== */

  const addVariant = () => {
    setForm((prev: any) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { color: "", images: [], sizes: [{ size: "", stock: 0 }] },
      ],
    }));
  };

  const removeVariant = (vIndex: number) => {
    if (form.variants.length <= 1) {
      toast.error("At least one variant is required");
      return;
    }
    const newVariants = form.variants.filter(
      (_: any, i: number) => i !== vIndex,
    );
    setForm({ ...form, variants: newVariants });
  };

  const updateVariant = (vIndex: number, field: string, value: any) => {
    setForm((prev: any) => {
      const newVariants = [...prev.variants];
      newVariants[vIndex] = { ...newVariants[vIndex], [field]: value };
      return { ...prev, variants: newVariants };
    });
  };

  const removeImageField = (vIndex: number, imgIndex: number) => {
    setForm((prev: any) => {
      const newVariants = [...prev.variants];
      newVariants[vIndex] = {
        ...newVariants[vIndex],
        images: newVariants[vIndex].images.filter(
          (_: any, i: number) => i !== imgIndex,
        ),
      };
      return { ...prev, variants: newVariants };
    });
  };

  const addSizeField = (vIndex: number) => {
    setForm((prev: any) => {
      const newVariants = [...prev.variants];
      newVariants[vIndex] = {
        ...newVariants[vIndex],
        sizes: [...newVariants[vIndex].sizes, { size: "", stock: 0 }],
      };
      return { ...prev, variants: newVariants };
    });
  };

  const uploadImage = async (file: File) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");

      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be under 5MB");
        return null;
      }

      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`${API}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!data.success) throw new Error(data.message);

      return data.url;
    } catch (err) {
      toast.error("Image upload failed");
      return null;
    }
  };

  const removeSizeField = (vIndex: number, sIndex: number) => {
    setForm((prev: any) => {
      const newVariants = [...prev.variants];
      newVariants[vIndex] = {
        ...newVariants[vIndex],
        sizes: newVariants[vIndex].sizes.filter(
          (_: any, i: number) => i !== sIndex,
        ),
      };
      return { ...prev, variants: newVariants };
    });
  };

  /* ===============================
        AUTH & FETCH
    =============================== */
  useEffect(() => {
    const stored = localStorage.getItem("userInfo");
    if (!stored) return router.replace("/account/login");
    const userInfo = JSON.parse(stored);
    if (!userInfo?.token || userInfo.user?.role?.toLowerCase() !== "admin") {
      return router.replace("/");
    }
    setAuthorized(true);
  }, [router]);

  useEffect(() => {
    if (!authorized) return;
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API}/categories?gender=${form.gender}`);
        const response = await res.json();
        setCategories(response.data || []);
      } catch (err) {
        console.error("Category fetch error:", err);
      }
    };
    fetchCategories();
  }, [authorized, form.gender]);

  const handleChange = (field: string, value: any) => {
    setForm((prev: any) => ({
      ...prev,
      [field]: value,
      ...(field === "gender" && { category: "", categorySlug: "" }),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!form.description.trim()) {
  toast.error("Description is required");
  setLoading(false);
  return;
}

    const generatedSlug =
      form.name
        ?.toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-") || "";
    if (form.variants.length === 0) {
      toast.error("Product must contain at least one variant");
      setLoading(false);
      return;
    }
    for (const v of form.variants) {
      if (!v.color) {
        toast.error("Color is required");
        setLoading(false);
        return;
      }

      if (!v.images.length) {
        toast.error("At least one image required");
        setLoading(false);
        return;
      }

      if (!v.sizes.length) {
        toast.error("Add at least one size");
        setLoading(false);
        return;
      }
    }
    const payload = {
  ...form,
  slug: generatedSlug,
  price: Number(form.price),

  // 🔥 IMPORTANT FIX
  details: form.details
  ? form.details
      .split("\n")
      .map((d: string) => d.trim())
      .filter(Boolean)
  : [],

  variants: form.variants.map((v: any) => ({
    color: v.color,
    images: v.images.filter((img: string) => img.trim() !== ""),
    sizes: v.sizes
      .filter((s: any) => s.size.trim() !== "")
      .map((s: any) => ({
        size: s.size,
        stock: Number(s.stock),
      })),
  })),
};

    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
      const res = await fetch(`${API}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userInfo?.token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

if (!res.ok) {
  console.error("BACKEND ERROR:", result);
  throw new Error(result.message || "Submission failed");
}
      toast.success("Product created successfully!");
      router.push("/admin/products");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!authorized)
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );

  return (
    <div className="min-h-[100vh]bg-[#f3f4f6] pb-20 font-sans text-slate-900">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-slate-100 rounded-lg"
              type="button"
            >
              <ChevronLeft size={20} className="text-slate-600" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-800">
                Create Product
              </h1>
              <p className="text-xs text-slate-400 font-medium uppercase">
                Drafting in {form.gender}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/products")}
              type="button"
              className="px-4 py-2 text-sm font-semibold text-slate-500"
            >
              Discard
            </button>
            <button
              form="product-form"
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <PackagePlus size={18} />
              )}
              Publish Product
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-[1400px] mx-auto px-6 mt-8">
        <form
          id="product-form"
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* COLUMN 1: BASIC INFO */}
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-50">
                <Info size={18} className="text-indigo-500" />
                <h2 className="font-bold text-slate-700 uppercase tracking-wider text-xs">
                  Core Details
                </h2>
              </div>
              <div className="space-y-5">
  {/* PRODUCT NAME */}
  <input
    required
    placeholder="Enter product name (e.g. Men Slim Fit Casual Shirt)"
    value={form.name}
    onChange={(e) => handleChange("name", e.target.value)}
    className="w-full border border-slate-200 p-3 rounded-xl focus:ring-4 focus:ring-indigo-50 outline-none transition-all text-sm font-medium"
  />

  {/* 🔥 ADD THIS (DESCRIPTION) */}
  <textarea
    rows={5}
    placeholder="Write product description (fabric, fit, features...)"
    value={form.description}
    onChange={(e) => handleChange("description", e.target.value)}
    className="w-full border border-slate-200 p-3 rounded-xl focus:ring-4 focus:ring-indigo-50 outline-none text-sm font-medium resize-none"
  />

  {/* DETAILS (YOU ALREADY HAVE THIS) */}
  <textarea
    rows={5}
    placeholder={`Enter product details (one per line)
Example:
Stretch Fabric
Slim Fit
Lightweight`}
    value={form.details}
    onChange={(e) => handleChange("details", e.target.value)}
    className="w-full border border-slate-200 p-3 rounded-xl focus:ring-4 focus:ring-indigo-50 outline-none text-sm font-medium resize-none"
  />

  {/* PRICE */}
  <input
    required
    type="number"
    placeholder="Enter price (e.g. 1299)"
    value={form.price || ""}
    onChange={(e) => handleChange("price", Number(e.target.value))}
    className="w-full border border-slate-200 p-3 rounded-xl focus:ring-4 focus:ring-indigo-50 outline-none text-sm font-bold text-indigo-600"
  />
</div>
            </section>

            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="font-bold text-slate-700 uppercase tracking-wider text-xs mb-4">
                Organization
              </h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-2">
                    Target Audience
                  </label>
                  <div className="flex p-1.5 bg-slate-100 rounded-xl">
                    {["men", "women"].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleChange("gender", g)}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all uppercase ${form.gender === g ? "bg-white shadow-sm text-indigo-600 border border-slate-200" : "text-slate-400"}`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-2">
                    Category
                  </label>
                  <select
                    required
                    value={form.categorySlug || ""}
                    onChange={(e) => {
                      const selected = categories.find(
                        (c) => c.slug === e.target.value,
                      );
                      handleChange("category", selected?.name || "");
                      handleChange("categorySlug", selected?.slug || "");
                    }}
                    className="w-full border border-slate-200 p-3 rounded-xl text-sm bg-white cursor-pointer outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          </div>

          {/* COLUMN 2 & 3: COLOR VARIANTS */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutGrid size={20} className="text-indigo-600" />
                <h2 className="font-extrabold text-slate-800 uppercase tracking-tighter text-lg">
                  Color Variants
                </h2>
              </div>
              <button
                type="button"
                onClick={addVariant}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all"
              >
                <Plus size={16} /> Add New Color
              </button>
            </div>

            {form.variants.map((variant: any, vIndex: number) => (
              <div
                key={`variant-${vIndex}`}
                className="relative bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="bg-slate-50/50 px-8 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="bg-white p-2 rounded-lg shadow-sm">
                      <Palette size={18} className="text-indigo-500" />
                    </div>
                    <input
                      placeholder="Enter color name (e.g. Black, Navy Blue, Olive Green)"
                      value={variant.color}
                      onChange={(e) =>
                        updateVariant(vIndex, "color", e.target.value)
                      }
                      className="bg-transparent border-none outline-none font-bold text-slate-700 placeholder:text-slate-300 w-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVariant(vIndex)}
                    className="text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                  <div className="p-8 border-r border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <ImageIcon size={14} /> Media Gallery
                      </h3>
                    </div>

                    {/* Upload Area */}
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl h-32 cursor-pointer hover:border-indigo-400 transition">
                      <span className="text-xs text-slate-400">
                        Drag image or click to upload
                      </span>

                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);

                          for (const file of files) {
                            toast.loading(`Uploading ${file.name}...`, {
                              id: file.name,
                            });

                            const url = await uploadImage(file);

                            if (url) {
                              const newImgs = [
                                ...new Set([...variant.images, url]),
                              ];
                              updateVariant(vIndex, "images", newImgs);

                              toast.success(`${file.name} uploaded`, {
                                id: file.name,
                              });
                            } else {
                              toast.error("Upload failed", { id: "upload" });
                            }
                          }
                        }}
                      />
                    </label>

                    {/* Preview Grid */}
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      {variant.images
                        .filter((img: string) => img)
                        .map((img: string, imgIndex: number) => (
                          <div key={imgIndex} className="relative group">
                            <img
                              src={img}
                              alt="Product variant"
                              className="w-full h-24 object-cover rounded-lg border"
                            />

                            {/* Remove button */}
                            <button
                              type="button"
                              onClick={() => removeImageField(vIndex, imgIndex)}
                              className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      {variant.sizes.length === 0 && (
                        <p className="text-xs text-gray-400 text-center">
                          No sizes added
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-8 bg-slate-50/20">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Box size={14} /> Size & Stock
                      </h3>
                      <button
                        type="button"
                        onClick={() => addSizeField(vIndex)}
                        className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md font-bold uppercase"
                      >
                        + Add
                      </button>
                    </div>

                    <div className="space-y-3">
                      {variant.sizes.map((item: any, sIndex: number) => (
                        <div
                          key={`size-${vIndex}-${sIndex}`}
                          className="flex items-center gap-2 bg-white p-3 rounded-xl border border-slate-100 shadow-sm"
                        >
                          <input
                            placeholder="Size"
                            value={item.size}
                            onChange={(e) => {
                              const newSizes = [...variant.sizes];
                              newSizes[sIndex] = {
                                ...newSizes[sIndex],
                                size: e.target.value,
                              };
                              updateVariant(vIndex, "sizes", newSizes);
                            }}
                            className="w-12 text-center text-xs font-bold text-indigo-600 outline-none"
                          />

                          <div className="h-4 w-[1px] bg-slate-100 mx-2" />

                          <input
                            min={0}
                            step={1}
                            type="number"
                            placeholder="Stock"
                            value={item.stock || ""}
                            onChange={(e) => {
                              const newSizes = [...variant.sizes];
                              newSizes[sIndex] = {
                                ...newSizes[sIndex],
                                stock: Number(e.target.value),
                              };
                              updateVariant(vIndex, "sizes", newSizes);
                            }}
                            className="flex-1 text-xs font-medium text-slate-500 outline-none"
                          />

                          {variant.sizes.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeSizeField(vIndex, sIndex)}
                              className="text-slate-200 hover:text-red-400"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="p-6 rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-200 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Box size={16} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    Public URL Preview
                  </span>
                </div>
                <p className="text-sm font-mono opacity-80 truncate max-w-md">
                  /products/
                  {form.name
                    ? form.name
                        .toLowerCase()
                        .trim()
                        .replace(/[^\w\s-]/g, "")
                        .replace(/[\s_-]+/g, "-")
                    : "new-product"}
                </p>
              </div>
              <div className="hidden md:block">
                <button
                  type="submit"
                  form="product-form"
                  className="bg-white text-indigo-600 px-6 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-lg"
                >
                  Ready to Publish?
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
