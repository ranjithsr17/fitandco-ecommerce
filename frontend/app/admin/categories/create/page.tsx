"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import slugify from "slugify";
import Image from "next/image";
import { toast } from "react-hot-toast";
import { UploadCloud, Loader2 } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "${process.env.NEXT_PUBLIC_API_URL}";

export default function CreateCategory() {
  const router = useRouter();

  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    image: "",
    gender: "men",
  });

  // AUTO GENERATE SLUG
  const handleNameChange = (value: string) => {
    setForm({
      ...form,
      name: value,
      slug: slugify(value, { lower: true }),
    });
  };

  // IMAGE UPLOAD
  const uploadImage = async (file: File) => {
    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      console.log("Uploading image...");

      const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

      const res = await fetch(`${API}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stored?.token}`,
        },
        body: formData,
      });

      const data = await res.json();

      console.log("Upload response:", data);

      if (!data?.url) throw new Error();

      setForm((prev) => ({
        ...prev,
        image: data.url,
      }));

      toast.success("Image uploaded");
    } catch (error) {
      console.error(error);
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // SUBMIT
  const submitHandler = async (e: any) => {
    e.preventDefault();
    if (!form.image) {
      toast.error("Please upload a category image");
      return;
    }

    const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

    if (!stored?.token) {
      toast.error("Unauthorized");
      router.push("/admin/login");
      return;
    }

    const res = await fetch(`${API}/admin/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stored.token}`,
      },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      throw new Error("Upload request failed");
    }

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.message || "Something went wrong");
      return;
    }

    toast.success("Category created");
    router.push("/admin/categories");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-8 flex justify-center items-start">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-10">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">
          Create New Category
        </h1>

        <form onSubmit={submitHandler} className="grid md:grid-cols-2 gap-10">
          {/* LEFT SIDE */}
          <div className="space-y-6">
            {/* NAME */}
            <div>
              <label className="text-sm font-medium text-gray-600">
                Category Name
              </label>

              <input
                type="text"
                placeholder="e.g. Shirts"
                className="mt-2 w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                required
              />
            </div>

            {/* SLUG */}
            <div>
              <label className="text-sm font-medium text-gray-600">Slug</label>

              <input
                type="text"
                className="mt-2 w-full border border-gray-200 p-3 rounded-xl bg-gray-100"
                value={form.slug}
                readOnly
              />
            </div>

            {/* GENDER */}
            <div>
              <label className="text-sm font-medium text-gray-600">
                Gender
              </label>

              <select
                className="mt-2 w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500"
                value={form.gender}
                onChange={(e) =>
                  setForm({
                    ...form,
                    gender: e.target.value,
                  })
                }
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
              </select>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div>
            <label className="text-sm font-medium text-gray-600">
              Category Image
            </label>

            {/* UPLOAD BOX */}
            <div className="mt-3 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-400 transition">
              <label className="cursor-pointer flex flex-col items-center gap-3">
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      uploadImage(e.target.files[0]);
                    }
                  }}
                />

                {uploading ? (
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                ) : (
                  <UploadCloud className="w-8 h-8 text-gray-400" />
                )}

                <p className="text-sm text-gray-500">
                  Click to upload category image
                </p>
              </label>

              {/* IMAGE PREVIEW */}
              {form.image && (
                <Image
                  src={form.image}
                  alt="Category"
                  width={600}
                  height={300}
                  className="mt-6 w-full h-52 object-cover rounded-xl shadow"
                />
              )}
            </div>
          </div>

          {/* BUTTONS */}
          <div className="col-span-2 flex justify-end gap-4 mt-8">
            <button
              type="button"
              onClick={() => router.push("/admin/categories")}
              className="px-6 py-2 border rounded-xl hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-8 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow"
            >
              Create Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
