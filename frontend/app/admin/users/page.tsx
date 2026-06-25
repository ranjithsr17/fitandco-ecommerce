"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Search, UserCheck, UserX, Ghost } from "lucide-react";

interface IUser {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isBlocked: boolean;
  isActive: boolean;
  isSubscribed: boolean; // ⭐ add this
  createdAt: string;
}

export default function UsersPage() {
  const { token, user } = useAuth();

  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState(""); // ✅ New filter for status
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
        "${process.env.NEXT_PUBLIC_API_URL}";

      // ✅ Included status in the query string
      const url = `${apiUrl}/user/all?page=${page}&limit=10&search=${encodeURIComponent(
        search,
      )}&role=${role}&status=${status}`;
if (!token) return;
      const res = await fetch(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!res.ok) {
        setError(`API error: ${res.status} ${res.statusText}`);
        setUsers([]);
        setTotalPages(1);
        return;
      }

      const data = await res.json();

      // Ensure we access data.data based on your backend response format
      setUsers(Array.isArray(data.data?.users) ? data.data.users : []);
      setTotalPages(data.data?.pages || 1);
    } catch (error) {
      setError(
        "Failed to fetch users. " +
          (error instanceof Error ? error.message : ""),
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
  if (token && user?.role === "admin") {
    fetchUsers();
  }
}, [page, role, status, search, token, user]); // ✅ Added status to dependencies

 const handleSearch = (e?: React.FormEvent) => {
  if (e) e.preventDefault();
  setPage(1);
};

  if (!token || user?.role !== "admin") {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-semibold mb-6">User Management</h1>
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100 flex items-center gap-2">
          <UserX size={18} />
          You must be logged in as an admin to view this page.
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
          User Management
        </h1>
        <p className="text-neutral-500 text-sm mt-1">
          Review and manage your fashion brand's registered accounts.
        </p>
      </header>

      {/* Filters */}
      <form className="flex flex-wrap gap-4 mb-8" onSubmit={handleSearch}>
        <div className="flex items-center border border-neutral-200 bg-white rounded-xl px-3 w-full md:w-80 focus-within:border-blue-500 transition-all">
          <Search size={18} className="text-neutral-400" />
          <input
            type="text"
            placeholder="Search name or email..."
            className="w-full p-2.5 outline-none text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="border border-neutral-200 bg-white rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          value={role}
          onChange={(e) => {
  setRole(e.target.value);
  setPage(1);
}}
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <select
          className="border border-neutral-200 bg-white rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          value={status}
          onChange={(e) => {
  setStatus(e.target.value);
  setPage(1);
}}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Deactivated</option>
        </select>

        <button
          type="submit"
          className="bg-black text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-neutral-800 transition-all shadow-sm"
        >
          Apply Filters
        </button>
      </form>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-[2rem] border border-neutral-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-neutral-50/50 text-neutral-500 text-[10px] font-black uppercase tracking-widest border-b border-neutral-100">
              <th className="p-6">User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Newsletter</th>
              <th className="pr-6">Joined</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center p-20 text-neutral-400">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-6 h-6 border-2 border-neutral-200 border-t-black rounded-full animate-spin" />
                    Loading Users...
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-20 text-neutral-500">
                  <Ghost className="mx-auto mb-2 text-neutral-300" size={32} />
                  No users found matching your criteria.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr
                  key={u._id}
                  className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors"
                >
                  <td className="p-6 font-bold text-neutral-900">{u.name}</td>
                  <td className="text-neutral-500">{u.email}</td>
                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        u.role === "admin"
                          ? "bg-purple-50 text-purple-600"
                          : "bg-blue-50 text-blue-600"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td>
                    {/* ✅ FIXED STATUS LOGIC */}
                    {u.isBlocked ? (
                      <span className="flex items-center gap-1.5 text-red-600 font-bold bg-red-50 px-2 py-1 rounded-full text-xs">
                        <UserX size={14} /> Blocked
                      </span>
                    ) : !u.isActive ? (
                      <span className="flex items-center gap-1.5 text-neutral-400 font-bold">
                        <Ghost size={14} /> Deactivated
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-green-600 font-bold bg-green-50 px-2 py-1 rounded-full text-xs">
                        <UserCheck size={14} /> Active
                      </span>
                    )}
                  </td>
                  <td>
                    {u.isSubscribed ? (
                      <span className="text-green-600 font-bold">
                        Subscribed
                      </span>
                    ) : (
                      <span className="text-neutral-400">Not Subscribed</span>
                    )}
                  </td>
                  <td className="pr-6 text-neutral-400">
                    {new Date(u.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-8">
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => setPage(i + 1)}
            className={`w-10 h-10 rounded-xl font-bold transition-all ${
              page === i + 1
                ? "bg-black text-white shadow-lg"
                : "bg-white border border-neutral-100 text-neutral-400 hover:border-black hover:text-black"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
