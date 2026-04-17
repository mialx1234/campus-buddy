"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import ReviewCard from "../../components/ReviewCard";
import { useParams } from "next/navigation";
import { useAuth } from "../../AuthProvider";

const professorData: Record<
  string,
  {
    name: string;
    department: string;
    averageRating: number;
    totalReviews: number;
    courses: string[];
    bio: string;
    tagSummary: string[];
    reviews: {
      id: string;
      title: string;
      description: string;
      author: string;
      timeAgo: string;
      rating: number;
      likes: number;
      tags: string[];
      replies: {
        id: string;
        author: string;
        body: string;
        timeAgo: string;
      }[];
    }[];
  }
> = {
  "Dr. Smith": {
    name: "Dr. Smith",
    department: "Computer Science",
    averageRating: 4.5,
    totalReviews: 23,
    courses: ["CSCI 1301"],
    bio: "Dr. Smith teaches introductory programming and is known for clear explanations and helpful office hours.",
    tagSummary: ["Helpful", "Clear Teaching", "Fair Pace", "Heavy Homework"],
    reviews: [
      {
        id: "dr-smith-review-1",
        title: "Very clear lectures and helpful examples",
        description:
          "Dr. Smith explains programming concepts in a really organized way, especially for beginners.",
        author: "Emily R.",
        timeAgo: "2d ago",
        rating: 4.8,
        likes: 15,
        tags: ["Helpful", "Clear Teaching"],
        replies: [
          {
            id: "reply-1",
            author: "Jason T.",
            body: "I agree, the examples really helped me.",
            timeAgo: "1d ago",
          },
        ],
      },
      {
        id: "dr-smith-review-2",
        title: "Good for intro CS students",
        description:
          "I liked that the assignments matched what we practiced in class. The pace felt fair.",
        author: "Jason T.",
        timeAgo: "5d ago",
        rating: 4.3,
        likes: 10,
        tags: ["Beginner Friendly", "Fair Pace"],
        replies: [],
      },
    ],
  },
  "Prof. John Smith": {
    name: "Prof. John Smith",
    department: "Computer Science",
    averageRating: 4.4,
    totalReviews: 27,
    courses: ["CSCI 1302"],
    bio: "Prof. John Smith teaches software development with a strong focus on practical coding and project-based learning.",
    tagSummary: ["Helpful", "Projects", "Lots of Reading", "Unorganized"],
    reviews: [
      {
        id: "john-smith-review-1",
        title: "Great for learning project structure",
        description:
          "He was really helpful when we were building bigger projects and breaking them into parts.",
        author: "Mia L.",
        timeAgo: "1d ago",
        rating: 4.6,
        likes: 17,
        tags: ["Helpful", "Projects"],
        replies: [],
      },
      {
        id: "john-smith-review-2",
        title: "Interesting class but sometimes a little unorganized",
        description:
          "I learned a lot, but sometimes lecture flow felt messy and there was a lot to keep up with.",
        author: "Daniel H.",
        timeAgo: "4d ago",
        rating: 3.9,
        likes: 9,
        tags: ["Unorganized", "Lots of Reading"],
        replies: [],
      },
    ],
  },
  "Dr. Williams": {
    name: "Dr. Williams",
    department: "Computer Science",
    averageRating: 4.0,
    totalReviews: 15,
    courses: ["CSCI 1302"],
    bio: "Dr. Williams emphasizes object-oriented design and expects students to keep up with weekly practice.",
    tagSummary: ["Challenging", "Useful", "Heavy Homework"],
    reviews: [
      {
        id: "dr-williams-review-1",
        title: "Challenging but helpful overall",
        description:
          "The class was not easy, but I definitely learned a lot about Java design and testing.",
        author: "Kevin D.",
        timeAgo: "6d ago",
        rating: 4.0,
        likes: 8,
        tags: ["Challenging", "Useful", "Heavy Homework"],
        replies: [],
      },
    ],
  },
  "Dr. Garcia": {
    name: "Dr. Garcia",
    department: "Computer Science",
    averageRating: 4.7,
    totalReviews: 20,
    courses: ["CSCI 2670"],
    bio: "Dr. Garcia is highly rated for making difficult data structures topics easier to understand.",
    tagSummary: ["Clear", "Engaging", "Helpful"],
    reviews: [
      {
        id: "dr-garcia-review-1",
        title: "Best explanations for data structures",
        description:
          "Honestly one of the clearest professors I’ve had. Trees and hash tables finally made sense.",
        author: "Ariana F.",
        timeAgo: "4d ago",
        rating: 4.9,
        likes: 22,
        tags: ["Clear", "Engaging", "Helpful"],
        replies: [],
      },
    ],
  },
};

export default function ProfessorPage() {
  const { isLoggedIn } = useAuth();
  const params = useParams();
  const professorName = decodeURIComponent(params.professorName as string);
  const professor = professorData[professorName];

  const [selectedTag, setSelectedTag] = useState<string>("All");

  const filteredReviews = useMemo(() => {
    if (!professor) return [];
    if (selectedTag === "All") return professor.reviews;
    return professor.reviews.filter((review) => review.tags.includes(selectedTag));
  }, [professor, selectedTag]);

  if (!professor) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">
            Professor not found
          </h1>
          <p className="mt-3 text-slate-600">
            We couldn&apos;t find a page for this professor yet.
          </p>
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
              {professor.name}
            </h1>
            <p className="mt-6 max-w-4xl leading-8 text-slate-700">
              {professor.bio}
            </p>

            <div className="mt-8">
              <h2 className="mb-4 text-xl font-bold text-slate-900">
                Courses Taught
              </h2>
              <div className="flex flex-wrap gap-3">
                {professor.courses.map((course) => (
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
              {professor.averageRating.toFixed(1)}
            </p>
            <p className="mt-3 text-sm text-slate-600">
              Based on {professor.totalReviews} reviews
            </p>
          </div>
        </section>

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

              {professor.tagSummary.map((tag) => (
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
                  title={review.title}
                  description={review.description}
                  author={review.author}
                  timeAgo={review.timeAgo}
                  rating={review.rating}
                  tags={review.tags}
                  initialLikes={review.likes}
                  initialReplies={review.replies}
                  canReply={isLoggedIn}
                />
              ))
            ) : (
              <div className="rounded-2xl bg-slate-50 p-6 text-slate-500">
                No reviews found for this tag.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}