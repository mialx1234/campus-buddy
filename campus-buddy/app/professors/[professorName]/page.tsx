"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ReviewCard from "../../components/ReviewCard";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import LeaveReviewSection from "./LeaveReviewSection";

type ProfessorSummary = {
  professorName: string;
  department?: string;
  averageRating?: number;
  totalReviewCount?: number;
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
  relatedCourse?: string;
};

const REVIEWS_PER_PAGE = 5;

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
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";

  const params = useParams();
  const professorName = decodeURIComponent(params.professorName as string);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [summary, setSummary] = useState<ProfessorSummary | null>(null);
  const [reviews, setReviews] = useState<ProfessorReview[]>([]);

  const currentUsername = session?.user?.name ?? "";

  useEffect(() => {
    const loadProfessor = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const [summaryResponse, reviewsResponse] = await Promise.all([
          fetch(`/api/professors?search=${encodeURIComponent(professorName)}`),
          fetch(
            `/api/professor-reviews?professorName=${encodeURIComponent(
              professorName
            )}&limit=100`
          ),
        ]);

        if (!summaryResponse.ok) {
          throw new Error("Failed to load professor data");
        }

        const summaryData = await summaryResponse.json();

        const matchingSummary = Array.isArray(summaryData)
          ? (summaryData as ProfessorSummary[]).find(
              (item) =>
                String(item.professorName ?? "").trim().toLowerCase() ===
                professorName.trim().toLowerCase()
            ) ??
            (summaryData as ProfessorSummary[]).find(
              (item) =>
                String(item.professorName ?? "")
                  .trim()
                  .toLowerCase()
                  .includes(professorName.trim().toLowerCase())
            ) ??
            null
          : null;

        setSummary(matchingSummary);

        if (reviewsResponse.ok) {
          const reviewsData = await reviewsResponse.json();
          setReviews(
            Array.isArray(reviewsData) ? (reviewsData as ProfessorReview[]) : []
          );
        } else {
          setReviews([]);
        }

        if (!matchingSummary) {
          setLoadError("We couldn&apos;t find this professor in the database.");
        }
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

  const handleReviewCreated = (newReview: ProfessorReview) => {
    setReviews((prev) => [newReview, ...prev]);

    setSummary((prev) => {
      if (!prev) return prev;

      const previousCount = Number(prev.totalReviewCount ?? 0);
      const previousAverage = Number(prev.averageRating ?? 0);
      const nextCount = previousCount + 1;
      const nextAverage =
        nextCount === 0
          ? newReview.rating
          : (previousAverage * previousCount + newReview.rating) / nextCount;

      return {
        ...prev,
        totalReviewCount: nextCount,
        averageRating: nextAverage,
      };
    });

    setCurrentPage(1);
  };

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

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTag, reviews.length]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE)
  );
  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * REVIEWS_PER_PAGE,
    currentPage * REVIEWS_PER_PAGE
  );

  const displayName = summary?.professorName ?? professorName;
  const coursesTaught = Array.isArray(summary?.coursesTaught)
    ? summary.coursesTaught
    : [];
  const totalReviews = Number(summary?.totalReviewCount ?? reviews.length ?? 0);
  const averageRating = Number(summary?.averageRating ?? 0);
  const department = summary?.department ?? "";

  const handleSaveReview = async (
    reviewId: string,
    payload: {
      reviewTitle: string;
      reviewText: string;
      rating: number;
      tags: string[];
    }
  ) => {
    const response = await fetch(
      `/api/professor-reviews/${encodeURIComponent(reviewId)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to update review.");
    }

    setReviews((prev) =>
      prev.map((review) =>
        review.id === reviewId
          ? ({ ...review, ...(data as ProfessorReview) } as ProfessorReview)
          : review
      )
    );
  };

  const handleDeleteReview = async (reviewId: string) => {
    const response = await fetch(
      `/api/professor-reviews/${encodeURIComponent(reviewId)}`,
      {
        method: "DELETE",
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to delete review.");
    }

    setReviews((prev) => prev.filter((review) => review.id !== reviewId));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">
            Loading professor...
          </h1>
        </main>
        <Footer />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">
            Professor not found
          </h1>
          <p className="mt-3 text-slate-600">
            {loadError || "We couldn&apos;t find this professor in the database."}
          </p>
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
              {department || "Professor Profile"}
            </p>
            <h1 className="mt-2 text-4xl font-bold text-slate-900">
              {displayName}
            </h1>
            <p className="mt-6 max-w-4xl leading-8 text-slate-700">
              Live reviews and rating metrics loaded from CampusBuddy database.
            </p>

            <div className="mt-8">
              <h2 className="mb-4 text-xl font-bold text-slate-900">
                Courses Taught
              </h2>
              {coursesTaught.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No course mappings found yet.
                </p>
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
            <div className="mt-4 flex items-end justify-center gap-2">
              <p className="text-6xl font-extrabold text-[#BA0C2F]">
                {averageRating.toFixed(2)}
              </p>
              <span className="pb-1 text-lg font-medium text-slate-400">
                /5.00
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Based on {totalReviews} reviews
            </p>
          </div>
        </section>

        <LeaveReviewSection
          professorName={displayName}
          department={department}
          defaultCourseCode={coursesTaught[0] ?? ""}
          onReviewCreated={handleReviewCreated}
        />

        <section className="mt-8 rounded-3xl bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-2xl font-bold text-slate-900">
              Student Reviews
            </h2>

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
              paginatedReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  reviewId={review.id}
                  title={review.reviewTitle}
                  description={review.reviewText}
                  author={review.author}
                  timeAgo={formatTimeAgo(review.timeDate ?? review.createdAt)}
                  rating={Number(review.rating ?? 0)}
                  tags={Array.isArray(review.tags) ? review.tags : []}
                  initialLikes={Number(review.likes ?? 0)}
                  canReply={isLoggedIn}
                  canManage={
                    isLoggedIn &&
                    review.author.trim() === currentUsername.trim()
                  }
                  onSaveEdit={(payload) => handleSaveReview(review.id, payload)}
                  onDelete={() => handleDeleteReview(review.id)}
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

          {filteredReviews.length > 0 && totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#BA0C2F] hover:text-[#BA0C2F] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      currentPage === page
                        ? "bg-[#BA0C2F] text-white"
                        : "border border-slate-300 text-slate-700 hover:border-[#BA0C2F] hover:text-[#BA0C2F]"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#BA0C2F] hover:text-[#BA0C2F] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}