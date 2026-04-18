"use client";

import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DiscussionCard from "./components/DiscussionCard";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, TrendingUp, PlusCircle } from "lucide-react";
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

type Comment = {
  id: string;
  author: string;
  body: string;
  timestamp: string;
};

const discussionIdMap: Record<string, string> = {
  "Need help with Java loops": "csci-1301-loops",
  "Best resources for studying recursion": "csci-1301-recursion",
  "Project idea for software development": "csci-1302-project-idea",
  "Help understanding linked lists": "csci-2670-linked-lists",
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

type CommentApiItem = {
  id: string;
  author: string;
  body: string;
  timeDate?: string;
  createdAt?: string;
};

export default function Home() {
  const { isLoggedIn, logout } = useAuth();
  const [currentUsername, setCurrentUsername] = useState("You");
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [selectedDiscussionId, setSelectedDiscussionId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commentsByDiscussion, setCommentsByDiscussion] = useState<Record<string, Comment[]>>({});
  const [topProfessors, setTopProfessors] = useState<ProfessorSummary[]>([]);
  const [popularCourses, setPopularCourses] = useState<CourseSummary[]>([]);
  const [isTopProfessorsLoading, setIsTopProfessorsLoading] = useState(true);

  useEffect(() => {
    const username = localStorage.getItem("username") || "You";
    setCurrentUsername(username);

    const loadInitialData = async () => {
      try {
        const [discussionResponse, professorResponse, courseResponse] = await Promise.all([
          fetch("/api/discussions?limit=8"),
          fetch("/api/professors"),
          fetch("/api/courses?limit=6"),
        ]);

        if (discussionResponse.ok) {
          const discussionData = await discussionResponse.json();
          const mapped: Discussion[] = Array.isArray(discussionData)
            ? (discussionData as DiscussionApiItem[]).map((discussion) => ({
                id: String(discussion.id),
                title: discussion.title,
                description: discussion.description ?? discussion.content ?? "",
                author: discussion.author,
                timeAgo: formatTimeAgo(discussion.timeDate ?? discussion.createdAt),
                commentCount: discussion.comments ?? 0,
                votes: discussion.votes ?? discussion.likes ?? 0,
                tags: Array.isArray(discussion.tags) ? discussion.tags : [],
              }))
            : [];

          setDiscussions(mapped);
          if (!selectedDiscussionId && mapped[0]?.id) {
            setSelectedDiscussionId(mapped[0].id);
          }
        }

        if (professorResponse.ok) {
          const professorData = await professorResponse.json();
          const mappedProfessors: ProfessorSummary[] = Array.isArray(professorData)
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
          setPopularCourses(mappedCourses);
        }
      } catch {
        // Keep empty state when API is unavailable.
      } finally {
        setIsTopProfessorsLoading(false);
      }
    };

    void loadInitialData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadCommentsForDiscussion = async (discussionId: string) => {
    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}/comments`);
      if (!response.ok) {
        return;
      }

      const data = await response.json();
      const mapped: Comment[] = Array.isArray(data)
        ? (data as CommentApiItem[]).map((comment) => ({
            id: String(comment.id),
            author: comment.author,
            body: comment.body,
            timestamp: formatTimeAgo(comment.timeDate ?? comment.createdAt),
          }))
        : [];

      setCommentsByDiscussion((prev) => ({ ...prev, [discussionId]: mapped }));
    } catch {
      // Ignore request failures to avoid interrupting UI usage.
    }
  };

  const handleDiscussionClick = (id: string) => {
    setSelectedDiscussionId(id);
    setIsModalOpen(true);
    if (!commentsByDiscussion[id]) {
      void loadCommentsForDiscussion(id);
    }
  };

  const handleOpenModal = () => {
    if (!selectedDiscussionId && discussions.length > 0) {
      setSelectedDiscussionId(discussions[0].id);
    }
    setIsModalOpen(true);

    const fallbackId = selectedDiscussionId ?? discussions[0]?.id;
    if (fallbackId && !commentsByDiscussion[fallbackId]) {
      void loadCommentsForDiscussion(fallbackId);
    }
  };

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    course: "",
    tag: "",
  });

  useEffect(() => {
    const username = localStorage.getItem("username") || "You";
    setCurrentUsername(username);
  }, []);

  const handleLogout = () => {
    logout();
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          author: currentUsername,
          relatedCourse: formData.course,
          tags: [formData.course, formData.tag].filter(Boolean),
        }),
      });

      if (!response.ok) {
        return;
      }

      const created = await response.json();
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
      setSelectedDiscussionId(newDiscussion.id);
      setCommentsByDiscussion((prev) => ({ ...prev, [newDiscussion.id]: [] }));
    } catch {
      return;
    }

    setFormData({
      title: "",
      description: "",
      course: "",
      tag: "",
    });
  };

  const handleSelectDiscussion = (id: string) => {
    setSelectedDiscussionId(id);
    if (!commentsByDiscussion[id]) {
      void loadCommentsForDiscussion(id);
    }
  };

  const handleAddComment = async (discussionId: string, body: string) => {
    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author: currentUsername, body }),
      });

      if (!response.ok) {
        return;
      }

      const created = await response.json();
      setCommentsByDiscussion((prev) => ({
        ...prev,
        [discussionId]: [
          ...(prev[discussionId] ?? []),
          {
            id: String(created.id),
            author: created.author,
            body: created.body,
            timestamp: formatTimeAgo(created.timeDate ?? created.createdAt),
          },
        ],
      }));

      setDiscussions((prev) =>
        prev.map((discussion) =>
          discussion.id === discussionId
            ? { ...discussion, commentCount: discussion.commentCount + 1 }
            : discussion
        )
      );
    } catch {
      // Ignore request failures to avoid blocking the modal.
    }
  };

  const handleDeleteComment = async (discussionId: string, commentId: string) => {
    try {
      const response = await fetch(
        `/api/discussions/${encodeURIComponent(discussionId)}/comments/${encodeURIComponent(commentId)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        return;
      }

      setCommentsByDiscussion((prev) => {
        const discussionComments = prev[discussionId] ?? [];
        return {
          ...prev,
          [discussionId]: discussionComments.filter((comment) => comment.id !== commentId),
        };
      });

      setDiscussions((prev) =>
        prev.map((discussion) =>
          discussion.id === discussionId
            ? { ...discussion, commentCount: Math.max(discussion.commentCount - 1, 0) }
            : discussion
        )
      );
    } catch {
      // Ignore request failures to avoid blocking the modal.
    }
  };

  const handleCreateDiscussion = async (courseCode: string, title: string, description: string) => {
    try {
      const response = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          author: currentUsername,
          relatedCourse: courseCode,
          tags: [courseCode],
        }),
      });

      if (!response.ok) {
        return;
      }

      const created = await response.json();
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
      setSelectedDiscussionId(newDiscussion.id);
      setCommentsByDiscussion((prev) => ({ ...prev, [newDiscussion.id]: [] }));
    } catch {
      // Ignore request failures to avoid blocking the modal.
    }
  };

  const handleDeleteDiscussion = async (discussionId: string) => {
    const discussionToDelete = discussions.find((discussion) => discussion.id === discussionId);
    if (!discussionToDelete || discussionToDelete.author !== currentUsername) {
      return;
    }

    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        return;
      }

      setDiscussions((prev) => prev.filter((discussion) => discussion.id !== discussionId));
      setCommentsByDiscussion((prev) => {
        const updated = { ...prev };
        delete updated[discussionId];
        return updated;
      });
      if (selectedDiscussionId === discussionId) {
        setSelectedDiscussionId(null);
      }
    } catch {
      // Ignore request failures to avoid blocking the modal.
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f8f8]">
      <Navbar />

      <section className="w-full bg-[#BA0C2F]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-10 py-20">
          <div className="max-w-xl text-white">
            <h1 className="text-5xl font-bold leading-tight">
              Welcome to
              <br />
              CampusBuddy
            </h1>

            <p className="mt-6 text-lg text-white/90">
              Your community-driven learning platform. Discuss courses,
              review professors, share resources, and learn together.
            </p>

            <div className="mt-8 flex gap-4">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/courses"
                    className="rounded-lg bg-white px-6 py-3 font-semibold text-[#c10022] transition hover:bg-gray-200"
                  >
                    Browse Courses
                  </Link>

                  <Link
                    href="/mini-courses"
                    className="rounded-lg border-2 border-white px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-black"
                  >
                    Explore Mini-Courses
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg bg-white px-6 py-3 font-semibold text-[#c10022] transition hover:bg-gray-200"
                  >
                    Log In
                  </Link>

                  <Link
                    href="/signup"
                    className="rounded-lg border-2 border-white px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-black"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="relative h-[300px] w-[600px] overflow-hidden rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <Image
              src="/images/arch.jpg"
              alt="UGA Arch"
              fill
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {isLoggedIn && (
        <section className="mx-auto max-w-7xl px-10 pt-14">
          <div className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <PlusCircle className="h-7 w-7 text-[#c10022]" />
              <h2 className="text-2xl font-bold text-[#0f172a]">
                Start a New Discussion
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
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
                    className="w-full rounded-2xl border border-gray-200 bg-[#f7f7f8] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#c10022]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="course"
                    className="mb-2 block text-sm font-semibold text-[#111827]"
                  >
                    Course
                  </label>
                  <input
                    id="course"
                    name="course"
                    type="text"
                    value={formData.course}
                    onChange={handleChange}
                    placeholder="Ex: CSCI 1302"
                    required
                    className="w-full rounded-2xl border border-gray-200 bg-[#f7f7f8] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#c10022]"
                  />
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
                  className="w-full rounded-2xl border border-gray-200 bg-[#f7f7f8] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#c10022]"
                />
              </div>

              <div>
                <label
                  htmlFor="tag"
                  className="mb-2 block text-sm font-semibold text-[#111827]"
                >
                  Extra Tag
                </label>
                <input
                  id="tag"
                  name="tag"
                  type="text"
                  value={formData.tag}
                  onChange={handleChange}
                  placeholder="Ex: Advice, Midterm, Study Group"
                  className="w-full rounded-2xl border border-gray-200 bg-[#f7f7f8] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#c10022]"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="rounded-lg bg-[#c10022] px-6 py-3 font-semibold text-white transition hover:bg-[#990e2a]"
                >
                  Post Discussion
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-[#374151] transition hover:border-[#c10022] hover:text-[#c10022]"
                >
                  Log Out
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-10 py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-7 w-7 text-[#c10022]" />
                <h2 className="text-4xl font-bold text-[#0f172a]">
                  Trending Discussions
                </h2>
              </div>

              <Link
                href="/courses"
                className="flex items-center gap-2 text-xl font-semibold text-[#c10022] hover:underline"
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
                  className="text-sm font-semibold text-[#c10022] hover:underline"
                >
                  Read more ↓
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm">
              <h3 className="mb-6 text-2xl font-bold text-[#0f172a]">
                Popular Courses
              </h3>

              <div className="space-y-4">
                {popularCourses.length === 0 ? (
                  <p className="text-sm text-[#6b7280]">Loading popular courses...</p>
                ) : (
                  popularCourses.map((course) => (
                    <Link
                      key={course.code}
                      href={
                        isLoggedIn
                          ? `/courses/${encodeURIComponent(course.code)}`
                          : "/login"
                      }
                      className="block rounded-2xl bg-[#f7f7f8] px-5 py-4 transition hover:-translate-y-0.5 hover:bg-[#efefef] hover:shadow-sm"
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

            <div className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <Star className="h-6 w-6 text-[#c10022]" />
                <h3 className="text-2xl font-bold text-[#0f172a]">
                  Top-Rated Professors
                </h3>
              </div>

              <div className="space-y-3">
                {isTopProfessorsLoading ? (
                  <p className="px-3 py-2 text-sm text-[#6b7280]">Loading top professors...</p>
                ) : topProfessors.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-[#6b7280]">No professor ratings found yet.</p>
                ) : (
                  topProfessors.map((professor) => (
                    <Link
                      key={professor.professorName}
                      href={`/professors/${encodeURIComponent(professor.professorName)}`}
                      className="rounded-xl transition hover:bg-[#f9fafb]"
                    >
                      <div className="flex items-center gap-3 px-3 py-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b0002a] text-sm font-bold text-white">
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