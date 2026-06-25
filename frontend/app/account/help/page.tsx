"use client";

import { useEffect, useState } from "react";
import {
  MessageCircle,
  Clock,
  CheckCircle2,
  Loader2,
  Inbox,
  Mail,
} from "lucide-react";

interface HelpQuery {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "Pending" | "Solved";
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}

export default function MyQueriesPage() {
  const [queries, setQueries] = useState<HelpQuery[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQueries = async () => {
      try {
        const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/help/my`, {
          headers: {
            Authorization: `Bearer ${stored?.token}`,
          },
        });

        const data = await res.json();

        if (data.success) {
          setQueries(data.data || []);
        }
      } catch (err) {
        console.error("Failed to load queries:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchQueries();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
          <MessageCircle className="text-blue-600" /> My Queries
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Track the status of support requests you've submitted.
        </p>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 className="animate-spin mr-2" size={20} /> Loading your
          queries...
        </div>
      )}

      {!loading && queries.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <Inbox className="mx-auto mb-4 text-gray-300" size={48} />
          <h3 className="font-semibold text-gray-700 mb-1">
            No queries yet
          </h3>
          <p className="text-gray-400 text-sm mb-6">
            Have a question or issue? Reach out to our support team.
          </p>
          <a
            href="/help"
            className="inline-block bg-black text-white px-6 py-3 rounded-lg hover:opacity-90 transition text-sm font-semibold"
          >
            Contact Support
          </a>
        </div>
      )}

      <div className="space-y-4">
        {queries.map((q) => (
          <div
            key={q._id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">{q.subject}</h3>
                <p className="text-xs text-gray-400 mt-1">
                  Submitted on{" "}
                  {new Date(q.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>

              <span
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  q.status === "Solved"
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {q.status === "Solved" ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <Clock size={14} />
                )}
                {q.status === "Solved" ? "Solved" : "Pending"}
              </span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1">
                Your message
              </p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {q.message}
              </p>
            </div>

            {q.adminReply ? (
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <p className="text-[11px] font-bold uppercase tracking-widest text-blue-500 mb-1 flex items-center gap-1.5">
                  <Mail size={12} /> Support reply
                  {q.repliedAt && (
                    <span className="text-blue-300 font-normal">
                      ·{" "}
                      {new Date(q.repliedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  )}
                </p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {q.adminReply}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">
                Our team hasn't replied yet — we'll notify you by email.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
