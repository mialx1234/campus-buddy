"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../AuthProvider";

export default function CreateDiscussionSection({
  courseCode,
}: {
  courseCode: string;
}) {
  const router = useRouter();
  const { isLoggedIn } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token")
          : null;

      console.log("token being sent:", token);

      if (!token) {
        setError("You must be logged in to create a discussion.");
        return;
      }

      console.log("CreateDiscussionSection submit fired");
      console.log("token in CreateDiscussionSection:", token);

      const response = await fetch("/api/discussions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          relatedCourse: courseCode,
          tags: [courseCode, tag].filter(Boolean),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to create discussion.");
        return;
      }

      setTitle("");
      setDescription("");
      setTag("");

      router.push(`/discussions/${encodeURIComponent(data.id)}`);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white p-8 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold text-slate-900">
        Make a Discussion
      </h2>

      {!isLoggedIn ? (
        <div className="rounded-2xl border border-yellow-300 bg-yellow-50 p-5">
          <p className="font-semibold text-yellow-900">
            Log in to start a discussion for this course.
          </p>
          <p className="mt-2 text-sm text-slate-700">
            You can still read existing discussions, but you need to be signed in
            to post your own.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block rounded-lg bg-yellow-500 px-4 py-2 font-semibold text-white transition hover:bg-yellow-600"
          >
            Log In to Post
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-900">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex: Best way to prepare for the next exam?"
              required
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-900">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Write your question or topic here..."
              rows={5}
              required
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-900">
              Extra Tag
            </label>
            <input
              type="text"
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              placeholder="Ex: Study Tips, Midterm, Advice"
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
            />
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[#BA0C2F] px-6 py-3 font-semibold text-white transition hover:bg-[#980a26] disabled:opacity-60"
          >
            {loading ? "Posting..." : "Post Discussion"}
          </button>
        </form>
      )}
    </div>
  );
}