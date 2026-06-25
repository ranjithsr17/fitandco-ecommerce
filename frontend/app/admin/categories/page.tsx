"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Edit, Plus } from "lucide-react";
import Image from "next/image";
import { toast } from "react-hot-toast";

interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  gender: string;
}

export default function AdminCategories() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGender, setSelectedGender] = useState<"all" | "men" | "women">(
    "all",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const itemsPerPage = 9;

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

        if (!stored?.token) {
          toast.error("Unauthorized");
          router.push("/admin/login");
          return;
        }

        if (!stored?.token) {
          router.push("/admin/login");
          return;
        }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/categories`,
          {
            headers: {
              Authorization: `Bearer ${stored.token}`,
            },
          },
        );

        const response = await res.json();
        setCategories(response.data || []);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [router]);

  const deleteHandler = async () => {
    if (!deleteId) return;

    setDeleting(true);

    const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/categories/${deleteId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${stored.token}`,
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Something went wrong");
        return;
      }

      setCategories((prev) => prev.filter((c) => c._id !== deleteId));
      setCurrentPage(1);
      setDeleteId(null);
    } catch (err) {
      console.log(err);
    } finally {
      setDeleting(false);
    }
  };

  // Pagination logic
  const filteredCategories = categories.filter(
    (cat) =>
      selectedGender === "all" || cat.gender.toLowerCase() === selectedGender,
  );
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCategories = filteredCategories.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handleGenderFilter = (gender: "all" | "men" | "women") => {
    setSelectedGender(gender);
    setCurrentPage(1); // Reset to page 1 when filter changes
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium">Loading categories...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold">Categories</h1>

        <button
          onClick={() => router.push("/admin/categories/create")}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Gender Filter Tabs */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => handleGenderFilter("all")}
          className={`px-6 py-2 rounded-lg font-semibold transition ${
            selectedGender === "all"
              ? "bg-indigo-600 text-white"
              : "bg-white text-gray-700 border border-gray-200 hover:border-indigo-600"
          }`}
        >
          All
        </button>
        <button
          onClick={() => handleGenderFilter("men")}
          className={`px-6 py-2 rounded-lg font-semibold transition ${
            selectedGender === "men"
              ? "bg-indigo-600 text-white"
              : "bg-white text-gray-700 border border-gray-200 hover:border-indigo-600"
          }`}
        >
          Men
        </button>
        <button
          onClick={() => handleGenderFilter("women")}
          className={`px-6 py-2 rounded-lg font-semibold transition ${
            selectedGender === "women"
              ? "bg-indigo-600 text-white"
              : "bg-white text-gray-700 border border-gray-200 hover:border-indigo-600"
          }`}
        >
          Women
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {paginatedCategories.map((cat) => (
          <div key={cat._id} className="bg-white rounded-xl shadow-md p-5">
            <Image
  src={cat.image || "/placeholder.png"}
  alt={cat.name}
  width={400}
  height={200}
  className="w-full h-40 object-cover rounded-lg mb-4"
  onError={(e) => {
    e.currentTarget.src = "/placeholder.png";
  }}
/>

            <h2 className="font-semibold text-lg">{cat.name}</h2>
            <p className="text-sm opacity-70">{cat.gender.toUpperCase()}</p>

            <div className="flex justify-between mt-4">
              <button
                onClick={() => router.push(`/admin/categories/${cat._id}/edit`)}
                className="text-blue-500 hover:text-blue-700"
              >
                <Edit size={18} />
              </button>

              <button
                onClick={() => setDeleteId(cat._id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredCategories.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600 font-medium">
            Showing {startIndex + 1}-
            {Math.min(startIndex + itemsPerPage, filteredCategories.length)} of{" "}
            {filteredCategories.length}
          </div>

          <div className="flex gap-2 items-center">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              ← Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-lg font-bold text-sm transition ${
                      currentPage === page
                        ? "bg-indigo-600 text-white"
                        : "bg-white border border-gray-200 text-gray-700 hover:border-indigo-600"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Next →
            </button>
          </div>
        </div>
      )}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-3 text-gray-900">
              Delete Category?
            </h2>

            <p className="text-gray-600 mb-6 text-sm leading-relaxed">
              This action cannot be undone. This will permanently delete the
              category.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg font-semibold text-gray-600 hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                onClick={deleteHandler}
                disabled={deleting}
                className="px-6 py-2 rounded-lg font-semibold text-white bg-red-600 hover:bg-red-700 transition disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
