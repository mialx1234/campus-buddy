"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ReviewCard from "../../components/ReviewCard";
import { useParams } from "next/navigation";
import { useAuth } from "../../AuthProvider";
import LeaveReviewSection from "./LeaveReviewSection";

type ProfessorSummary = {
  professorName: string;
  department?: string;
  averageRating: number;
  totalReviewCount: number;
  coursesTaught?: string[];
};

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

const formatTimeAgo = (dateValue?: string) => {
  if (!dateValue) return "Just now";
  const timestamp = new Date(dateValue).getTime();
  if (Number.isNaN(timestamp)) return "Just now";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const toTitleCase = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

export default function ProfessorPage() {
  const { isLoggedIn } = useAuth();
  const params = useParams();
  const professorName = decodeURIComponent(params.professorName as string);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [summary, setSummary] = useState<ProfessorSummary | null>(null);
  const [reviews, setReviews] = useState<ProfessorReview[]>([]);

  useEffect(() => {
    const loadProfessor = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const [summaryResponse, reviewsResponse] = await Promise.all([
          fetch(`/api/professors?search=${encodeURIComponent(professorName)}`),
          fetch(`/api/professors/${encodeURIComponent(professorName)}/reviews`),
        ]);

        if (!summaryResponse.ok || !reviewsResponse.ok) {
          throw new Error("Failed to load professor data");
        }

        const summaryData = await summaryResponse.json();
        const reviewsData = await reviewsResponse.json();

        const matchingSummary = Array.isArray(summaryData)
          ? (summaryData as ProfessorSummary[]).find(
              (item) => item.professorName.toLowerCase() === professorName.toLowerCase()
            ) ?? (summaryData as ProfessorSummary[])[0] ?? null
          : null;

        setSummary(matchingSummary);
        setReviews(Array.isArray(reviewsData) ? (reviewsData as ProfessorReview[]) : []);
      } catch {
        setSummary(null);
        setReviews([]);
        setLoadError("Could not load professor details right now.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadProfessor();
  }, [professorName]);

  const tagSummary = useMemo(() => {
    const tags = new Set<string>();
    for (const review of reviews) {
      for (const tag of review.tags ?? []) {
        if (tag.trim()) tags.add(tag.trim());
      }
    }

    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (selectedTag === "All") return reviews;
    return reviews.filter((review) => (review.tags ?? []).includes(selectedTag));
  }, [reviews, selectedTag]);

  const displayName = summary?.professorName ?? professorName;
  const coursesTaught = summary?.coursesTaught ?? [];
  const totalReviews = summary?.totalReviewCount ?? reviews.length;
  const averageRating = Number(summary?.averageRating ?? 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">Loading professor...</h1>
        </main>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">Professor not available</h1>
          <p className="mt-3 text-slate-600">{loadError}</p>
          <Link
            href="/courses"
            className="mt-6 inline-block rounded-lg bg-[#BA0C2F] px-5 py-3 font-semibold text-white"
          >
            Back to Courses
          </Link>
        </main>
      </div>
    );
  }

  if (!summary && reviews.length === 0) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">Professor not found</h1>
          <p className="mt-3 text-slate-600">We couldn&apos;t find this professor in the database.</p>
          <Link
            href="/courses"
            className="mt-6 inline-block rounded-lg bg-[#BA0C2F] px-5 py-3 font-semibold text-white"
          >
            Back to Courses
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">
        <Link
          href="/courses"
          className="mb-6 inline-block text-sm font-medium text-[#BA0C2F] hover:underline"
        >
          ← Back to Courses
        </Link>

        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#BA0C2F]">
              {summary?.department || "Professor Profile"}
            </p>
            <h1 className="mt-2 text-4xl font-bold text-slate-900">{displayName}</h1>
            <p className="mt-6 max-w-4xl leading-8 text-slate-700">
              Live reviews and rating metrics loaded from CampusBuddy database.
            </p>

            <div className="mt-8">
              <h2 className="mb-4 text-xl font-bold text-slate-900">Courses Taught</h2>
              {coursesTaught.length === 0 ? (
                <p className="text-sm text-slate-500">No course mappings found yet.</p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {coursesTaught.map((course) => (
                    <Link
                      key={course}
                      href={`/courses/${encodeURIComponent(course)}`}
                      className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#BA0C2F] hover:text-[#BA0C2F]"
                    >
                      {course}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Average Rating
            </p>
            <p className="mt-4 text-6xl font-extrabold text-[#BA0C2F]">
              {averageRating.toFixed(2)}
            </p>
            <p className="mt-3 text-sm text-slate-600">Based on {totalReviews} reviews</p>
          </div>
        </section>

        <LeaveReviewSection
          professorName={displayName}
          department={summary?.department ?? ""}
          defaultCourseCode={coursesTaught[0] ?? ""}
        />

        <section className="mt-8 rounded-3xl bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Student Reviews</h2>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTag("All")}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedTag === "All"
                    ? "bg-[#BA0C2F] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All
              </button>

              {tagSummary.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    selectedTag === tag
                      ? "bg-[#BA0C2F] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {toTitleCase(tag)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            {filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  title={review.reviewTitle}
                  description={review.reviewText}
                  author={review.author}
                  timeAgo={formatTimeAgo(review.timeDate ?? review.createdAt)}
                  rating={Number(review.rating ?? 0)}
                  tags={Array.isArray(review.tags) ? review.tags : []}
                  initialLikes={Number(review.likes ?? 0)}
                  canReply={isLoggedIn}
                />
              ))
            ) : (
              <div className="rounded-2xl bg-slate-50 p-6 text-slate-500">
                {reviews.length === 0
                  ? "No reviews yet for this professor."
                  : "No reviews found for this tag."}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
