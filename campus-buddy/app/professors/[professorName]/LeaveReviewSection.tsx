"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "../../AuthProvider";

const TAG_OPTIONS = [
  "Helpful",
  "Clear Teaching",
  "Organized",
  "Challenging",
  "Heavy Homework",
  "Fast Pace",
  "Projects",
  "Beginner Friendly",
  "Lots of Reading",
  "Unorganized",
];

type ProfessorReview = {
  id: string;
  reviewTitle: string;
  reviewText: string;
  author: string;
  timeDate?: string;
  createdAt?: string;
  rating: number;
  likes?: number;
  tags?: string[];
};

export default function LeaveReviewSection({
  professorName,
  department,
  defaultCourseCode,
  onReviewCreated,
}: {
  professorName: string;
  department: string;
  defaultCourseCode: string;
  onReviewCreated: (review: ProfessorReview) => void;
}) {
  const { isLoggedIn } = useAuth();

  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [courseCode, setCourseCode] = useState(defaultCourseCode);
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token")
          : null;

      if (!token) {
        setError("You must be logged in to leave a review.");
        return;
      }

      const response = await fetch("/api/professor-reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          professorName,
          department,
          courseCode,
          reviewTitle,
          reviewText,
          rating,
          tags: selectedTags,
          likes: 0,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to submit review.");
        return;
      }

      onReviewCreated(data as ProfessorReview);

      setReviewTitle("");
      setReviewText("");
      setCourseCode(defaultCourseCode);
      setRating(5);
      setSelectedTags([]);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 rounded-3xl bg-white p-8 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold text-slate-900">
        Leave a Review
      </h2>

      {!isLoggedIn ? (
        <div className="rounded-2xl border border-yellow-300 bg-yellow-50 p-5">
          <p className="font-semibold text-yellow-900">
            Log in to leave a review for this professor.
          </p>
          <p className="mt-2 text-sm text-slate-700">
            You can still read existing reviews, but you need to be signed in to
            post your own.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block rounded-lg bg-yellow-500 px-4 py-2 font-semibold text-white transition hover:bg-yellow-600"
          >
            Log In to Review
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-900">
              Review Title
            </label>
            <input
              type="text"
              value={reviewTitle}
              onChange={(event) => setReviewTitle(event.target.value)}
              placeholder="Ex: Clear lectures and helpful assignments"
              required
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-900">
              Course Code
            </label>
            <input
              type="text"
              value={courseCode}
              onChange={(event) => setCourseCode(event.target.value)}
              placeholder="Ex: CSCI 1302"
              required
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-900">
              Rating
            </label>
            <select
              value={rating}
              onChange={(event) => setRating(Number(event.target.value))}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
            >
              <option value={5}>5 - Excellent</option>
              <option value={4}>4 - Good</option>
              <option value={3}>3 - Average</option>
              <option value={2}>2 - Below Average</option>
              <option value={1}>1 - Poor</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-900">
              Review
            </label>
            <textarea
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              placeholder="Share your experience with this professor..."
              rows={5}
              required
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-900">
              Tags
            </label>
            <div className="flex flex-wrap gap-2">
              {TAG_OPTIONS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      isSelected
                        ? "bg-[#BA0C2F] text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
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
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}
    </div>
  );
}