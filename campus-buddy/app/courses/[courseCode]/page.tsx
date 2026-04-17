import Link from "next/link";
import Navbar from "../../components/Navbar";
import DiscussionCard from "../../components/DiscussionCard";

const coursePageData: Record<
  string,
  {
    courseCode: string;
    courseName: string;
    description: string;
    overview: string;
    professors: { name: string; rating: number; reviews: number }[];
    discussions: {
      id: string;
      title: string;
      description: string;
      author: string;
      timeAgo: string;
      commentCount: number;
      votes: number;
      tags: string[];
    }[];
  }
> = {
  "CSCI 1301": {
    courseCode: "CSCI 1301",
    courseName: "Introduction to Programming",
    description: "Fundamentals of programming using Java.",
    overview:
      "This course introduces the basics of programming, including variables, conditionals, loops, methods, and simple object-oriented ideas using Java.",
    professors: [
      { name: "Dr. Smith", rating: 4.5, reviews: 23 },
      { name: "Dr. Johnson", rating: 4.2, reviews: 18 },
    ],
    discussions: [
      {
        id: "csci-1301-loops",
        title: "Need help with Java loops",
        description:
          "I am stuck on nested for loops in the CSCI 1301 lab. Can someone share a simple example?",
        author: "Alex W.",
        timeAgo: "45m ago",
        commentCount: 3,
        votes: 12,
        tags: ["Java", "Loops"],
      },
      {
        id: "csci-1301-recursion",
        title: "Best resources for studying recursion",
        description:
          "What is the easiest way to learn recursion before the next quiz?",
        author: "Mia T.",
        timeAgo: "2h ago",
        commentCount: 5,
        votes: 18,
        tags: ["Recursion", "Study Tips"],
      },
    ],
  },
  "CSCI 1302": {
    courseCode: "CSCI 1302",
    courseName: "Software Development",
    description: "Object-oriented programming and software design.",
    overview:
      "This course focuses on object-oriented programming, software design, testing, and larger Java projects. Students build a stronger foundation for later CS courses.",
    professors: [
      { name: "Prof. John Smith", rating: 4.4, reviews: 27 },
      { name: "Dr. Williams", rating: 4.0, reviews: 15 },
    ],
    discussions: [
      {
        id: "csci-1302-project-idea",
        title: "Project idea for software development",
        description:
          "Does anyone have a good project idea for CSCI 1302 that uses APIs?",
        author: "Jordan S.",
        timeAgo: "1h ago",
        commentCount: 4,
        votes: 8,
        tags: ["Projects", "APIs"],
      },
    ],
  },
  "CSCI 2670": {
    courseCode: "CSCI 2670",
    courseName: "Data Structures",
    description: "Advanced data structures and algorithms.",
    overview:
      "This course covers linked lists, stacks, queues, trees, hash tables, and algorithm analysis.",
    professors: [
      { name: "Dr. Garcia", rating: 4.7, reviews: 20 },
      { name: "Dr. Lee", rating: 4.5, reviews: 19 },
    ],
    discussions: [
      {
        id: "csci-2670-linked-lists",
        title: "Help understanding linked lists",
        description:
          "Can someone explain the difference between singly and doubly linked lists?",
        author: "Sam K.",
        timeAgo: "3h ago",
        commentCount: 2,
        votes: 10,
        tags: ["Data Structures", "Linked Lists"],
      },
    ],
  },
};

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseCode: string }>;
}) {
  const { courseCode } = await params;
  const decodedCourseCode = decodeURIComponent(courseCode);
  const course = coursePageData[decodedCourseCode];

  if (!course) {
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
            {course.courseCode}
          </p>
          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            {course.courseName}
          </h1>
          <p className="mt-4 text-lg text-slate-600">{course.description}</p>
        </section>

        <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-8">
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900">
                Course Overview
              </h2>
              <p className="mt-4 leading-8 text-slate-700">{course.overview}</p>
            </div>

            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold text-slate-900">
                Discussions
              </h2>

              <div className="space-y-5">
                {course.discussions.map((discussion) => (
                  <Link
                    key={discussion.id}
                    href={`/discussions/${discussion.id}`}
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
            </div>
          </div>

          <div>
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold text-slate-900">
                Professor Rate
              </h2>

              <div className="space-y-4">
                {course.professors.map((professor) => (
                  <Link
                    key={professor.name}
                    href={`/professors/${encodeURIComponent(professor.name)}`}
                    className="block rounded-2xl border border-slate-200 p-4 transition hover:border-[#BA0C2F] hover:bg-slate-50"
                  >
                    <p className="font-semibold text-slate-900">
                      {professor.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      ⭐ {professor.rating} · {professor.reviews} reviews
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}