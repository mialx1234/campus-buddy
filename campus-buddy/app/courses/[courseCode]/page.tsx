import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import DiscussionCard from "../../components/DiscussionCard";
import CreateDiscussionSection from "./CreateDiscussionSection";
import connectMongoDB from "@/config/mongodb";
import Course from "@/models/courseSchema";
import Post from "@/models/postSchema";
import ProfessorReview from "@/models/professorReviewSchema";

type CourseDocument = {
  _id: string;
  code: string;
  title: string;
  description?: string;
  department?: string;
  rating?: number;
  discussions?: number;
  professors?: string[];
};

type DiscussionDocument = {
  _id: string;
  title: string;
  content: string;
  authorName: string;
  createdAt?: string;
  commentsCount?: number;
  upvotes?: number;
  tags?: string[];
};

type ProfessorSummary = {
  professorName: string;
  averageRating: number;
  totalReviewCount: number;
};

const DISCUSSIONS_PER_PAGE = 6;

const normalizeCode = (value: string) => value.toUpperCase().replace(/[-\s]+/g, " ").trim();

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

export default async function CourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ courseCode: string }>;
  searchParams?: Promise<{ page?: string }>;
}) {
  const { courseCode } = await params;
  const resolvedSearchParams = (await searchParams) ?? {};
  const decodedCourseCode = decodeURIComponent(courseCode);
  const normalizedCourseCode = normalizeCode(decodedCourseCode);
  const escapedCode = escapeRegex(normalizedCourseCode);

  const rawPage = Number(resolvedSearchParams.page ?? "1");
  const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const skip = (currentPage - 1) * DISCUSSIONS_PER_PAGE;

  await connectMongoDB();

  const [course, discussionsRaw, totalDiscussions, professorRatingsRaw] = await Promise.all([
    Course.findOne(
      { code: normalizedCourseCode },
      "code title description department rating discussions professors"
    ).lean(),
    Post.find(
      { courseCode: { $regex: `^${escapedCode}$`, $options: "i" } },
      "title content authorName createdAt commentsCount upvotes tags"
    )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(DISCUSSIONS_PER_PAGE)
      .lean(),
    Post.countDocuments({
      courseCode: { $regex: `^${escapedCode}$`, $options: "i" },
    }),
    ProfessorReview.aggregate<ProfessorSummary>([
      {
        $match: {
          courseCode: { $regex: `^${escapedCode}$`, $options: "i" },
        },
      },
      {
        $group: {
          _id: "$professorName",
          averageRating: { $avg: "$rating" },
          totalReviewCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          professorName: "$_id",
          averageRating: { $round: ["$averageRating", 2] },
          totalReviewCount: 1,
        },
      },
      { $sort: { averageRating: -1, totalReviewCount: -1 } },
    ]),
  ]);

  const mappedCourse = course as CourseDocument | null;
  const discussions = (discussionsRaw as DiscussionDocument[]).map((discussion) => ({
    id: String(discussion._id),
    title: discussion.title,
    description: discussion.content,
    author: discussion.authorName,
    timeAgo: formatTimeAgo(discussion.createdAt),
    commentCount: discussion.commentsCount ?? 0,
    votes: discussion.upvotes ?? 0,
    tags: Array.isArray(discussion.tags) ? discussion.tags : [],
  }));

  const professorRatings = professorRatingsRaw as ProfessorSummary[];
  const totalPages = Math.max(1, Math.ceil(totalDiscussions / DISCUSSIONS_PER_PAGE));

  if (!mappedCourse) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">Course not found</h1>
          <p className="mt-3 text-slate-600">We couldn&apos;t find a page for this course.</p>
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

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Link
          href="/courses"
          className="mb-6 inline-block text-sm font-medium text-[#BA0C2F] hover:underline"
        >
          ← Back to Course Directory
        </Link>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#BA0C2F]">
            {mappedCourse.code}
          </p>
          <h1 className="mt-2 text-4xl font-bold text-slate-900">{mappedCourse.title}</h1>
          <p className="mt-4 text-lg text-slate-600">
            {mappedCourse.department
              ? `${mappedCourse.department} course`
              : "Course details are loaded from the database."}
          </p>
        </section>

        <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-8">
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900">Course Overview</h2>
              <p className="mt-4 leading-8 text-slate-700">
                {mappedCourse.description || "No course overview available yet."}
              </p>
              <p className="mt-3 text-sm text-slate-500">
                Current average rating: {Number(mappedCourse.rating ?? 0).toFixed(2)}
              </p>
            </div>

            <CreateDiscussionSection courseCode={mappedCourse.code} />

            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold text-slate-900">Discussions</h2>

              {discussions.length === 0 ? (
                <p className="text-sm text-slate-600">
                  No discussions have been posted for this course yet.
                </p>
              ) : (
                <>
                  <div className="space-y-5">
                    {discussions.map((discussion) => (
                      <Link
                        key={discussion.id}
                        href={`/discussions/${encodeURIComponent(discussion.id)}`}
                        className="block"
                      >
                        <DiscussionCard
                          title={discussion.title}
                          description={discussion.description}
                          author={discussion.author}
                          timeAgo={discussion.timeAgo}
                          commentCount={discussion.commentCount}
                          votes={discussion.votes}
                          tags={discussion.tags}
                        />
                      </Link>
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                      <Link
                        href={`/courses/${encodeURIComponent(mappedCourse.code)}?page=${Math.max(
                          currentPage - 1,
                          1
                        )}`}
                        className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                          currentPage === 1
                            ? "pointer-events-none border-slate-200 text-slate-400"
                            : "border-slate-300 text-slate-700 hover:border-[#BA0C2F] hover:text-[#BA0C2F]"
                        }`}
                      >
                        Previous
                      </Link>

                      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                        <Link
                          key={page}
                          href={`/courses/${encodeURIComponent(mappedCourse.code)}?page=${page}`}
                          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                            currentPage === page
                              ? "bg-[#BA0C2F] text-white"
                              : "border border-slate-300 text-slate-700 hover:border-[#BA0C2F] hover:text-[#BA0C2F]"
                          }`}
                        >
                          {page}
                        </Link>
                      ))}

                      <Link
                        href={`/courses/${encodeURIComponent(mappedCourse.code)}?page=${Math.min(
                          currentPage + 1,
                          totalPages
                        )}`}
                        className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                          currentPage === totalPages
                            ? "pointer-events-none border-slate-200 text-slate-400"
                            : "border-slate-300 text-slate-700 hover:border-[#BA0C2F] hover:text-[#BA0C2F]"
                        }`}
                      >
                        Next
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div>
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold text-slate-900">Professor Rate</h2>

              {mappedCourse.professors && mappedCourse.professors.length > 0 ? (
                <div className="space-y-4">
                  {mappedCourse.professors.map((professorName) => {
                    const professor =
                      professorRatings.find((item) => item.professorName === professorName) ?? {
                        professorName,
                        averageRating: 0,
                        totalReviewCount: 0,
                      };

                    return (
                      <Link
                        key={professorName}
                        href={`/professors/${encodeURIComponent(professorName)}`}
                        className="block rounded-2xl border border-slate-200 p-4 transition hover:border-[#BA0C2F] hover:bg-slate-50"
                      >
                        <p className="font-semibold text-slate-900">{professorName}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          {professor.totalReviewCount > 0
                            ? `⭐ ${professor.averageRating.toFixed(2)} · ${professor.totalReviewCount} reviews`
                            : "No reviews yet"}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  No professor data available for this course yet.
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}