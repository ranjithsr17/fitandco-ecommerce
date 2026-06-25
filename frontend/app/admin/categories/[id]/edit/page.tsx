"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import toast from "react-hot-toast";

const API = process.env.NEXT_PUBLIC_API_URL || "${process.env.NEXT_PUBLIC_API_URL}";

export default function EditCategory() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    gender: "men",
    image: "",
  });

  useEffect(() => {
    const fetchCategory = async () => {
      const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

      if (!stored?.token) {
        toast.error("Unauthorized");
        router.push("/admin/login");
        return;
      }

      const res = await fetch(`${API}/admin/categories/${id}`, {
        headers: {
          Authorization: `Bearer ${stored.token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to load category");
        router.push("/admin/categories");
        return;
      }

      setForm(data.data);
      setLoading(false);
    };

    if (id) fetchCategory();
  }, [id]);

  const uploadImage = async (file: File) => {
    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

      const res = await fetch(`${API}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stored?.token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload request failed");
      }

      const data = await res.json();

      console.log("Upload response:", data); // DEBUG

      if (!data || !data.url) {
        throw new Error("No image URL returned");
      }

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

  const submitHandler = async (e: any) => {
    e.preventDefault();

    const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

    if (!stored?.token) {
      toast.error("Unauthorized");
      return;
    }

    const res = await fetch(`${API}/admin/categories/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stored.token}`,
      },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      toast.success("Category updated");
      router.push("/admin/categories");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-lg">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-10 flex justify-center">
      <div className="w-full max-w-5xl bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-10">
        <h1 className="text-3xl font-bold mb-8">Edit Category</h1>

        <form onSubmit={submitHandler} className="grid grid-cols-2 gap-10">
          {/* LEFT SIDE */}
          <div className="space-y-6">
            <div>
              <label className="text-sm font-medium text-gray-600">
                Category Name
              </label>

              <input
                className="mt-2 w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-400 outline-none"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Slug</label>

              <input
                className="mt-2 w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-400 outline-none"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">
                Gender
              </label>

              <select
                className="mt-2 w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-400 outline-none"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
              </select>
            </div>
          </div>

          {/* IMAGE UPLOAD */}
          <div>
            <label className="text-sm font-medium text-gray-600">
              Category Image
            </label>

            <div
              className="mt-3 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-500 hover:bg-indigo-50 transition cursor-pointer"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) uploadImage(file);
              }}
            >
              <label className="cursor-pointer block">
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

                {!uploading && !form.image && (
                  <div className="space-y-2">
                    <p className="text-gray-500 font-medium">
                      Drag & drop image here
                    </p>
                    <p className="text-sm text-gray-400">or click to upload</p>
                  </div>
                )}

                {uploading && (
                  <div className="flex items-center justify-center gap-2 text-indigo-500">
                    <div className="animate-spin h-5 w-5 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
                    Uploading image...
                  </div>
                )}

                {!uploading && form.image && (
                  <div className="relative">
                    <Image
                      src={form.image}
                      alt="Category"
                      width={500}
                      height={300}
                      className="w-full h-56 object-cover rounded-xl shadow"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          image: "",
                        }))
                      }
                      className="absolute top-3 right-3 bg-black/60 text-white px-3 py-1 text-xs rounded-lg hover:bg-black"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* BUTTONS */}
          <div className="col-span-2 flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={() => router.push("/admin/categories")}
              className="px-6 py-2 rounded-xl border hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={uploading}
              className="px-8 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
