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
  department: string;
  averageRating: number;
  totalReviewCount: number;
  coursesTaught: string[];
};

type ProfessorReview = {
  id: string;
  professorName: string;
  department: string;
  relatedCourse: string;
  reviewTitle: string;
  reviewText: string;
  author: string;
  rating: number;
  tags: string[];
  likes: number;
  timeDate?: string;
  createdAt?: string;
  updatedAt?: string;
};

export default function ProfessorPage() {
  const { isLoggedIn } = useAuth();
  const params = useParams();
  const professorName = decodeURIComponent(params.professorName as string);

  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [professor, setProfessor] = useState<ProfessorSummary | null>(null);
  const [reviews, setReviews] = useState<ProfessorReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfessorPage = async () => {
      setLoading(true);
      setError("");

      try {
        const [professorResponse, reviewsResponse] = await Promise.all([
          fetch(`/api/professors/${encodeURIComponent(professorName)}`),
          fetch(`/api/professors/${encodeURIComponent(professorName)}/reviews`),
        ]);

        if (!professorResponse.ok) {
          const professorError = await professorResponse.json().catch(() => null);
          setError(professorError?.message || "Professor not found.");
          setLoading(false);
          return;
        }

        const professorData = await professorResponse.json();
        setProfessor(professorData);

        if (reviewsResponse.ok) {
          const reviewsData = await reviewsResponse.json();
          setReviews(reviewsData);
        } else {
          setReviews([]);
        }
      } catch {
        setError("Failed to load professor page.");
      } finally {
        setLoading(false);
      }
    };

    void loadProfessorPage();
  }, [professorName]);

  const tagSummary = useMemo(() => {
    const uniqueTags = new Set<string>();
    reviews.forEach((review) => {
      review.tags.forEach((tag) => uniqueTags.add(tag));
    });
    return Array.from(uniqueTags);
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (selectedTag === "All") return reviews;
    return reviews.filter((review) => review.tags.includes(selectedTag));
  }, [reviews, selectedTag]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-10">
          <p className="text-sm text-slate-500">Loading professor page...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!professor || error) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">
            Professor not found
          </h1>
          <p className="mt-3 text-slate-600">
            {error || "We couldn&apos;t find a page for this professor yet."}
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

  const hasReviews = professor.totalReviewCount > 0;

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
              {professor.department}
            </p>
            <h1 className="mt-2 text-4xl font-bold text-slate-900">
              {professor.professorName}
            </h1>
            <p className="mt-6 max-w-4xl leading-8 text-slate-700">
              Student reviews and ratings for {professor.professorName}. Browse
              feedback by tag and see which courses students mention most often.
            </p>

            <div className="mt-8">
              <h2 className="mb-4 text-xl font-bold text-slate-900">
                Courses Taught
              </h2>
              <div className="flex flex-wrap gap-3">
                {professor.coursesTaught.map((course) => (
                  <Link
                    key={course}
                    href={`/courses/${encodeURIComponent(course)}`}
                    className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#BA0C2F] hover:text-[#BA0C2F]"
                  >
                    {course}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Average Rating
            </p>
            <p className="mt-4 text-6xl font-extrabold text-[#BA0C2F]">
              {hasReviews ? professor.averageRating.toFixed(1) : "N/A"}
            </p>
            <p className="mt-3 text-sm text-slate-600">
              Based on {professor.totalReviewCount} reviews
            </p>
          </div>
        </section>

        <LeaveReviewSection
          professorName={professor.professorName}
          department={professor.department}
          defaultCourseCode={professor.coursesTaught[0] ?? ""}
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
                  {tag}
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
                  timeAgo={review.timeDate || review.createdAt || "Recently"}
                  rating={review.rating}
                  tags={review.tags}
                  initialLikes={review.likes}
                  initialReplies={[]}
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