import Link from "next/link";
import { headers } from "next/headers";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import DiscussionCard from "../../components/DiscussionCard";
import CreateDiscussionSection from "./CreateDiscussionSection";

type Course = {
  code: string;
  title: string;
  description?: string;
  department?: string;
  rating?: number;
  discussions?: number;
  professors?: string[];
};

type Discussion = {
  id: string;
  title: string;
  content?: string;
  description?: string;
  author: string;
  timeDate?: string;
  createdAt?: string;
  votes?: number;
  likes?: number;
  tags: string[];
  relatedCourse: string;
  comments?: number;
};

type ProfessorSummary = {
  professorName: string;
  department?: string;
  averageRating?: number;
  totalReviewCount?: number;
  coursesTaught?: string[];
};

async function getBaseUrl() {
  const headerStore = await headers();
  const host = headerStore.get("host");
  const protocol = headerStore.get("x-forwarded-proto") ?? "http";

  if (!host) {
    return "http://localhost:3000";
  }

  return `${protocol}://${host}`;
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseCode: string }>;
}) {
  const { courseCode } = await params;
  const decodedCourseCode = decodeURIComponent(courseCode);
  const baseUrl = await getBaseUrl();

  const [courseResponse, discussionsResponse] = await Promise.all([
    fetch(`${baseUrl}/api/courses?code=${encodeURIComponent(decodedCourseCode)}`, {
      cache: "no-store",
    }),
    fetch(
      `${baseUrl}/api/discussions?courseCode=${encodeURIComponent(decodedCourseCode)}`,
      {
        cache: "no-store",
      }
    ),
  ]);

  if (!courseResponse.ok) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">Course not found</h1>
          <p className="mt-3 text-slate-600">
            We couldn&apos;t find a page for this course yet.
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

  const course: Course = await courseResponse.json();
  const discussions: Discussion[] = discussionsResponse.ok
    ? await discussionsResponse.json()
    : [];

  const professorSummaries: ProfessorSummary[] = await Promise.all(
    (course.professors ?? []).map(async (professorName) => {
      try {
        const response = await fetch(
          `${baseUrl}/api/professors/${encodeURIComponent(professorName)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          return {
            professorName,
            averageRating: 0,
            totalReviewCount: 0,
          };
        }

        return await response.json();
      } catch {
        return {
          professorName,
          averageRating: 0,
          totalReviewCount: 0,
        };
      }
    })
  );

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Link
          href="/courses"
          className="mb-6 inline-block text-sm font-medium text-[#BA0C2F] hover:underline"
        >
          ← Back to Course Directory
        </Link>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#BA0C2F]">
            {course.code}
          </p>
          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            {course.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            {course.description || "No course description available yet."}
          </p>
        </section>

        <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-8">
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900">
                Course Overview
              </h2>
              <p className="mt-4 leading-8 text-slate-700">
                {course.description || "No course overview available yet."}
              </p>
            </div>

            <CreateDiscussionSection courseCode={course.code} />

            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold text-slate-900">
                Discussions
              </h2>

              {discussions.length > 0 ? (
                <div className="space-y-5">
                  {discussions.map((discussion) => (
                    <Link
                      key={discussion.id}
                      href={`/discussions/${discussion.id}`}
                      className="block"
                    >
                      <DiscussionCard
                        title={discussion.title}
                        description={
                          discussion.description || discussion.content || ""
                        }
                        author={discussion.author}
                        timeAgo={discussion.timeDate || discussion.createdAt || "Recently"}
                        commentCount={discussion.comments ?? 0}
                        votes={discussion.votes ?? discussion.likes ?? 0}
                        tags={discussion.tags ?? []}
                      />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-50 p-6 text-slate-500">
                  No discussions for this course yet.
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold text-slate-900">
                Professor Rate
              </h2>

              {professorSummaries.length > 0 ? (
                <div className="space-y-4">
                  {professorSummaries.map((professor) => (
                    <Link
                      key={professor.professorName}
                      href={`/professors/${encodeURIComponent(
                        professor.professorName
                      )}`}
                      className="block rounded-2xl border border-slate-200 p-4 transition hover:border-[#BA0C2F] hover:bg-slate-50"
                    >
                      <p className="font-semibold text-slate-900">
                        {professor.professorName}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        ⭐ {(professor.averageRating ?? 0).toFixed(1)} ·{" "}
                        {professor.totalReviewCount ?? 0} reviews
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-50 p-6 text-slate-500">
                  No professor data available yet.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}