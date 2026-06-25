"use client";

import { useState, useEffect } from "react";
import {
  Link as LinkIcon,
  Trash2,
  Plus,
  Image as ImageIcon,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import toast from "react-hot-toast";

interface Poster {
  _id: string;
  imageUrl: string;
  targetGender: "men" | "women";
}

export default function PostersPage() {
  const [posters, setPosters] = useState<Poster[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [newPoster, setNewPoster] = useState({
    image: null as File | null,
    gender: "men" as "men" | "women",
  });

  /* ---------------- FETCH POSTERS ---------------- */
  const fetchPosters = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/posters`,
      );
      const data = await res.json();
      setPosters(data.posters || data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosters();
  }, []);

  useEffect(() => {
    if (!newPoster.image) return;

    const url = URL.createObjectURL(newPoster.image);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [newPoster.image]);

  /* ---------------- HANDLE SUBMIT ---------------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPoster.image) {
      toast.error("Please upload an image");
      return;
    }

    if (newPoster.image.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("image", newPoster.image);
      formData.append("targetGender", newPoster.gender);

      const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/posters`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${stored?.token}`,
          },
          body: formData,
        },
      );

      if (res.ok) {
        toast.success("Poster uploaded successfully");
        fetchPosters();
        setNewPoster({ image: null, gender: "men" });
      } else {
        toast.error("Upload failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Upload error");
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------- HANDLE DELETE ---------------- */
  const deletePoster = async (id: string) => {
    try {
      const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/posters/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${stored?.token}`,
          },
        },
      );

      if (res.ok) {
        setPosters((prev) => prev.filter((p) => p._id !== id));
        toast.success("Poster deleted successfully");
      }
    } catch (err) {
      console.error("Delete failed", err);
      toast.error("Failed to delete poster");
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-20">
      <header className="mb-10">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Hero Banners
        </h1>
        <p className="text-slate-500 mt-2 text-lg">
          Manage storefront sliders by uploading banner images.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* LEFT: LINK INPUT SECTION */}
        <div className="xl:col-span-4">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 sticky top-8">
            <h2 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
              <Plus size={20} className="text-indigo-600" /> Upload Poster
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* URL Input */}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase text-slate-400 tracking-widest block">
                  Upload Image
                </label>

                <div
                  className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center bg-slate-50 hover:bg-slate-100 transition cursor-pointer"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      setNewPoster({ ...newPoster, image: file });
                    }
                  }}
                  onClick={() =>
                    document.getElementById("posterUpload")?.click()
                  }
                >
                  <ImageIcon
                    size={32}
                    className="mx-auto text-slate-400 mb-3"
                  />

                  <p className="text-sm text-slate-600 font-medium">
                    Drag & drop an image here
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    or click to upload
                  </p>

                  <input
                    id="posterUpload"
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) =>
                      setNewPoster({
                        ...newPoster,
                        image: e.target.files?.[0] || null,
                      })
                    }
                  />
                </div>
              </div>

              {/* Gender Selection Toggle */}
              <div>
                <label className="text-xs font-black uppercase text-slate-400 mb-3 block tracking-widest">
                  Store Section
                </label>
                <div className="flex p-1.5 bg-slate-100 rounded-2xl">
                  <button
                    type="button"
                    onClick={() =>
                      setNewPoster({ ...newPoster, gender: "men" })
                    }
                    className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                      newPoster.gender === "men"
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    Men
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setNewPoster({ ...newPoster, gender: "women" })
                    }
                    className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                      newPoster.gender === "women"
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    Women
                  </button>
                </div>
              </div>

              {/* Live Preview of the pasted link */}
              {newPoster.image && (
                <div className="mt-4 animate-in fade-in zoom-in duration-300">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">
                    Preview
                  </p>
                  <div className="h-32 rounded-2xl overflow-hidden border border-slate-200">
                    <img
                      src={previewUrl!}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  </div>
                </div>
              )}

              <button
                disabled={submitting || !newPoster.image}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-black transition-all disabled:bg-slate-200 disabled:text-slate-400 flex items-center justify-center gap-2"
              >
                {submitting ? "Saving..." : "Add to Slider"}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT: LIVE PREVIEW GALLERY */}
        <div className="xl:col-span-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 bg-slate-200 rounded-3xl" />
              ))}
            </div>
          ) : posters.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem] p-24 flex flex-col items-center text-slate-400 shadow-sm">
              <ImageIcon size={48} className="mb-4 opacity-20" />
              <p className="font-medium text-lg">
                Upload a poster on the left to display it here.
              </p>
              <p className="text-sm">
                Paste a link on the left to see it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posters.map((poster) => (
                <div
                  key={poster._id}
                  className="group relative bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100"
                >
                  <div className="h-64 overflow-hidden relative">
                    <img
                      src={poster.imageUrl}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      alt="Banner"
                    />
                    <div className="absolute top-5 left-5">
                      <span
                        className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg ${
                          poster.targetGender === "men"
                            ? "bg-indigo-600 text-white"
                            : "bg-rose-500 text-white"
                        }`}
                      >
                        {poster.targetGender} Collection
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex justify-between items-center bg-white">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="bg-slate-50 p-2 rounded-lg shrink-0">
                        <ImageIcon size={18} className="text-slate-400" />
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-800 uppercase tracking-tight">
                          Poster Image
                        </p>
                        <a
                          href={poster.imageUrl}
                          target="_blank"
                          className="text-[10px] text-indigo-500 font-medium truncate flex items-center gap-1 hover:underline"
                        >
                          View Source <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                    <button
                      onClick={() => deletePoster(poster._id)}
                      className="bg-slate-50 text-slate-400 hover:text-rose-600 p-3 hover:bg-rose-50 rounded-2xl transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
