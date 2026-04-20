"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DiscussionCard from "./components/DiscussionCard";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, TrendingUp, ChevronDown } from "lucide-react";
import { useAuth } from "./AuthProvider";

type CourseSummary = {
  code: string;
  title: string;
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

const initialsFromName = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .slice(0, 3)
    .join("");

type Discussion = {
  id: string;
  title: string;
  description: string;
  author: string;
  timeAgo: string;
  commentCount: number;
  votes: number;
  tags: string[];
};

type ProfessorSummary = {
  professorName: string;
  averageRating: number;
  totalReviewCount: number;
};

type DiscussionApiItem = {
  id: string;
  title: string;
  description?: string;
  content?: string;
  author: string;
  timeDate?: string;
  createdAt?: string;
  comments?: number;
  votes?: number;
  likes?: number;
  tags?: string[];
};

export default function Home() {
  const { isLoggedIn } = useAuth();
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [topProfessors, setTopProfessors] = useState<ProfessorSummary[]>([]);
  const [popularCourses, setPopularCourses] = useState<CourseSummary[]>([]);
  const [allCourses, setAllCourses] = useState<CourseSummary[]>([]);
  const [isTopProfessorsLoading, setIsTopProfessorsLoading] = useState(true);
  const [discussionError, setDiscussionError] = useState("");
  const [discussionLoading, setDiscussionLoading] = useState(false);

  const [courseSearch, setCourseSearch] = useState("");
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const courseDropdownRef = useRef<HTMLDivElement | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    course: "",
    tag: "",
  });

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [discussionResponse, professorResponse, courseResponse] =
          await Promise.all([
            fetch("/api/discussions?limit=4"),
            fetch("/api/professors"),
            fetch("/api/courses"),
          ]);

        if (discussionResponse.ok) {
          const discussionData = await discussionResponse.json();
          const mapped: Discussion[] = Array.isArray(discussionData)
            ? (discussionData as DiscussionApiItem[]).map((discussion) => ({
                id: String(discussion.id),
                title: discussion.title,
                description: discussion.description ?? discussion.content ?? "",
                author: discussion.author,
                timeAgo: formatTimeAgo(
                  discussion.timeDate ?? discussion.createdAt
                ),
                commentCount: discussion.comments ?? 0,
                votes: discussion.votes ?? discussion.likes ?? 0,
                tags: Array.isArray(discussion.tags) ? discussion.tags : [],
              }))
            : [];

          setDiscussions(mapped);
        }

        if (professorResponse.ok) {
          const professorData = await professorResponse.json();
          const mappedProfessors: ProfessorSummary[] = Array.isArray(
            professorData
          )
            ? professorData
                .map((professor) => ({
                  professorName: String(professor.professorName ?? "").trim(),
                  averageRating: Number(professor.averageRating ?? 0),
                  totalReviewCount: Number(professor.totalReviewCount ?? 0),
                }))
                .filter((professor) => professor.professorName)
                .slice(0, 6)
            : [];

          setTopProfessors(mappedProfessors);
        }

        if (courseResponse.ok) {
          const courseData = await courseResponse.json();
          const mappedCourses: CourseSummary[] = Array.isArray(courseData)
            ? courseData
                .map((course) => ({
                  code: String(course.code ?? "").trim(),
                  title: String(course.title ?? "").trim(),
                }))
                .filter((course) => course.code && course.title)
            : [];

          setAllCourses(mappedCourses);
          setPopularCourses(mappedCourses.slice(0, 6));
        }
      } catch {
        // ignore for now
      } finally {
        setIsTopProfessorsLoading(false);
      }
    };

    void loadInitialData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        courseDropdownRef.current &&
        !courseDropdownRef.current.contains(event.target as Node)
      ) {
        setIsCourseDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const query = courseSearch.trim().toLowerCase();

    if (!query) {
      return allCourses.slice(0, 8);
    }

    return allCourses
      .filter(
        (course) =>
          course.code.toLowerCase().includes(query) ||
          course.title.toLowerCase().includes(query) ||
          `${course.code} ${course.title}`.toLowerCase().includes(query)
      )
      .slice(0, 8);
  }, [allCourses, courseSearch]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCourseInputChange = (value: string) => {
    setCourseSearch(value);
    setIsCourseDropdownOpen(true);
    setFormData((prev) => ({
      ...prev,
      course: "",
    }));
  };

  const handleCourseSelect = (course: CourseSummary) => {
    setCourseSearch(`${course.code} — ${course.title}`);
    setFormData((prev) => ({
      ...prev,
      course: course.code,
    }));
    setIsCourseDropdownOpen(false);
  };

  const resolveCourseCode = () => {
    if (formData.course) return formData.course;

    const normalized = courseSearch.trim().toLowerCase();
    if (!normalized) return "";

    const exactMatch = allCourses.find(
      (course) =>
        course.code.toLowerCase() === normalized ||
        course.title.toLowerCase() === normalized ||
        `${course.code} — ${course.title}`.toLowerCase() === normalized
    );

    return exactMatch?.code ?? "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDiscussionError("");

    const selectedCourseCode = resolveCourseCode();
    if (!selectedCourseCode) {
      setIsCourseDropdownOpen(true);
      setDiscussionError("Please select a valid course.");
      return;
    }

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token")
        : null;

    if (!token) {
      setDiscussionError("You must be logged in to create a discussion.");
      return;
    }

    try {
      setDiscussionLoading(true);

      const response = await fetch("/api/discussions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title,
          content: formData.description,
          courseCode: selectedCourseCode,
          tags: [selectedCourseCode, formData.tag.trim()].filter(Boolean),
        }),
      });

      const created = await response.json();

      if (!response.ok) {
        setDiscussionError(created.message || "Failed to create discussion.");
        return;
      }

      const newDiscussion: Discussion = {
        id: String(created.id),
        title: created.title,
        description: created.description ?? created.content ?? "",
        author: created.author,
        timeAgo: formatTimeAgo(created.timeDate ?? created.createdAt),
        commentCount: created.comments ?? 0,
        votes: created.votes ?? created.likes ?? 0,
        tags: Array.isArray(created.tags) ? created.tags : [],
      };

      setDiscussions((prev) => [newDiscussion, ...prev]);

      setFormData({
        title: "",
        description: "",
        course: "",
        tag: "",
      });
      setCourseSearch("");
      setIsCourseDropdownOpen(false);
    } catch {
      setDiscussionError("Something went wrong. Please try again.");
    } finally {
      setDiscussionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <section className="relative isolate w-full overflow-hidden">
        <div className="relative min-h-[78vh] w-full">
          <Image
            src="/images/arch.jpg"
            alt="UGA Arch"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[62%_center]"
          />

          <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-7xl items-center justify-start px-6 sm:px-10">
            <div className="w-full max-w-[520px] rounded-[2rem] border border-white/50 bg-white/45 p-8 text-left text-[#111827] shadow-[0_20px_60px_rgba(0,0,0,0.10)] backdrop-blur-md sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#BA0C2F]">
                UGA Student Community
              </p>

              <h1 className="mt-4 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
                Welcome to
                <span className="mt-2 block text-[#BA0C2F]">CampusBuddy</span>
              </h1>

              <p className="mt-6 max-w-[44ch] text-base leading-7 text-[#374151] sm:text-lg">
                Discuss courses, review professors, share resources, and learn
                together with fellow UGA students.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/courses"
                      className="inline-flex items-center justify-center rounded-full bg-[#BA0C2F] px-6 py-3 text-sm font-semibold text-white transition hover:scale-[1.02] hover:bg-[#a20b28]"
                    >
                      Browse Courses
                    </Link>

                    <Link
                      href="/mini-courses"
                      className="inline-flex items-center justify-center rounded-full border border-white/70 bg-white/80 px-6 py-3 text-sm font-semibold text-[#111827] transition hover:bg-white"
                    >
                      Explore Mini-Courses
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center rounded-full bg-[#BA0C2F] px-6 py-3 text-sm font-semibold text-white transition hover:scale-[1.02] hover:bg-[#a20b28]"
                    >
                      Log In
                    </Link>

                    <Link
                      href="/signup"
                      className="inline-flex items-center justify-center rounded-full border border-white/70 bg-white/80 px-6 py-3 text-sm font-semibold text-[#111827] transition hover:bg-white"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {isLoggedIn && (
        <section className="relative overflow-hidden px-6 pt-14 pb-10 sm:px-10 lg:pt-18">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(186,12,47,0.10),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(186,12,47,0.06),transparent_28%)]" />

          <div className="mx-auto max-w-7xl">
            <div className="w-full rounded-[2rem] border border-[#BA0C2F]/20 bg-white/70 p-8 text-left text-[#111827] shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur-md sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#BA0C2F]">
                Join the Conversation
              </p>

              <h2 className="mt-4 text-3xl font-bold leading-[1.08] sm:text-4xl">
                Start a New Discussion
              </h2>

              <p className="mt-4 max-w-[54ch] text-base leading-7 text-[#374151] sm:text-lg">
                Ask questions, share advice, and connect your post to the right
                course.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="title"
                      className="mb-2 block text-sm font-semibold text-[#111827]"
                    >
                      Title
                    </label>
                    <input
                      id="title"
                      name="title"
                      type="text"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Ex: Best professor for CSCI 1302?"
                      required
                      className="w-full rounded-2xl border border-[#BA0C2F]/10 bg-white/80 px-4 py-3 text-sm text-[#111827] outline-none transition placeholder:text-[#6b7280] focus:border-[#BA0C2F]"
                    />
                  </div>

                  <div ref={courseDropdownRef} className="relative">
                    <label
                      htmlFor="course-search"
                      className="mb-2 block text-sm font-semibold text-[#111827]"
                    >
                      Course
                    </label>

                    <div className="relative">
                      <input
                        id="course-search"
                        type="text"
                        value={courseSearch}
                        onChange={(e) => handleCourseInputChange(e.target.value)}
                        onFocus={() => setIsCourseDropdownOpen(true)}
                        placeholder="Search by course code or title"
                        required
                        className="w-full rounded-2xl border border-[#BA0C2F]/10 bg-white/80 px-4 py-3 pr-11 text-sm text-[#111827] outline-none transition placeholder:text-[#6b7280] focus:border-[#BA0C2F]"
                      />
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                    </div>

                    {isCourseDropdownOpen && (
                      <div className="absolute z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-2xl border border-[#BA0C2F]/15 bg-white/90 shadow-[0_18px_40px_rgba(15,23,42,0.12)] backdrop-blur-md">
                        {filteredCourses.length > 0 ? (
                          filteredCourses.map((course) => (
                            <button
                              key={course.code}
                              type="button"
                              onClick={() => handleCourseSelect(course)}
                              className="block w-full border-b border-gray-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-[#fff8f9]"
                            >
                              <p className="text-sm font-semibold text-[#111827]">
                                {course.code}
                              </p>
                              <p className="mt-0.5 text-sm text-[#6b7280]">
                                {course.title}
                              </p>
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-[#6b7280]">
                            No courses found.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-semibold text-[#111827]"
                  >
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Write your question or topic here..."
                    required
                    rows={5}
                    className="w-full rounded-2xl border border-[#BA0C2F]/10 bg-white/80 px-4 py-3 text-sm text-[#111827] outline-none transition placeholder:text-[#6b7280] focus:border-[#BA0C2F]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tag"
                    className="mb-2 block text-sm font-semibold text-[#111827]"
                  >
                    Extra Tag{" "}
                    <span className="font-normal text-[#6b7280]">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="tag"
                    name="tag"
                    type="text"
                    value={formData.tag}
                    onChange={handleChange}
                    placeholder="Ex: Advice, Midterm, Study Group"
                    className="w-full rounded-2xl border border-[#BA0C2F]/10 bg-white/80 px-4 py-3 text-sm text-[#111827] outline-none transition placeholder:text-[#6b7280] focus:border-[#BA0C2F]"
                  />
                </div>

                {discussionError && (
                  <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    {discussionError}
                  </div>
                )}

                <div className="flex justify-end pt-3">
                  <button
                    type="submit"
                    disabled={discussionLoading}
                    className="rounded-full bg-[#BA0C2F] px-6 py-3 font-semibold text-white transition hover:scale-[1.02] hover:bg-[#a20b28] disabled:opacity-60"
                  >
                    {discussionLoading ? "Posting..." : "Post Discussion"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <div className="mb-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-7 w-7 text-[#BA0C2F]" />
                <h2 className="text-3xl font-bold text-[#0f172a] sm:text-4xl">
                  Trending Discussions
                </h2>
              </div>

              <Link
                href="/courses"
                className="flex items-center gap-2 text-base font-semibold text-[#BA0C2F] hover:underline sm:text-lg"
              >
                View All
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>

            <div className="space-y-6">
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

            {!isLoggedIn && (
              <div className="mt-6 flex justify-center">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-[#BA0C2F] hover:underline"
                >
                  Read more ↓
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
              <h3 className="mb-6 text-2xl font-bold text-[#0f172a]">
                Popular Courses
              </h3>

              <div className="space-y-4">
                {popularCourses.length === 0 ? (
                  <p className="text-sm text-[#6b7280]">
                    Loading popular courses...
                  </p>
                ) : (
                  popularCourses.map((course) => (
                    <Link
                      key={course.code}
                      href={
                        isLoggedIn
                          ? `/courses/${encodeURIComponent(course.code)}`
                          : "/login"
                      }
                      className="block rounded-2xl border border-transparent bg-[#f8fafc] px-5 py-4 transition hover:-translate-y-0.5 hover:border-gray-200 hover:bg-white hover:shadow-sm"
                    >
                      <p className="text-lg font-semibold text-[#111827]">
                        {course.title}
                      </p>
                      <p className="mt-1 text-sm text-[#6b7280]">
                        {course.code}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
              <div className="mb-6 flex items-center gap-3">
                <Star className="h-6 w-6 text-[#BA0C2F]" />
                <h3 className="text-2xl font-bold text-[#0f172a]">
                  Top-Rated Professors
                </h3>
              </div>

              <div className="space-y-3">
                {isTopProfessorsLoading ? (
                  <p className="px-3 py-2 text-sm text-[#6b7280]">
                    Loading top professors...
                  </p>
                ) : topProfessors.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-[#6b7280]">
                    No professor ratings found yet.
                  </p>
                ) : (
                  topProfessors.map((professor) => (
                    <Link
                      key={professor.professorName}
                      href={`/professors/${encodeURIComponent(
                        professor.professorName
                      )}`}
                      className="block rounded-xl transition hover:bg-[#f9fafb]"
                    >
                      <div className="flex items-center gap-3 px-3 py-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#BA0C2F] text-sm font-bold text-white">
                          {initialsFromName(professor.professorName)}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#111827]">
                            {professor.professorName}
                          </p>

                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6b7280]">
                            <span className="text-[#f4b400]">⭐</span>
                            <span className="font-semibold text-[#111827]">
                              {Number(professor.averageRating).toFixed(2)}
                            </span>
                            <span>({professor.totalReviewCount} reviews)</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}