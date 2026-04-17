"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../AuthProvider";
import { useParams } from "next/navigation";
import Footer from "../../components/Footer";

type Discussion = {
  id: string;
  title: string;
  content?: string;
  description?: string;
  author: string;
  timeDate?: string;
  createdAt?: string;
  updatedAt?: string;
  votes?: number;
  likes?: number;
  tags: string[];
  relatedCourse: string;
};

type Comment = {
  id: string;
  discussionId: string;
  author: string;
  body: string;
  timeDate?: string;
  createdAt?: string;
  updatedAt?: string;
};

export default function DiscussionDetailPage() {
  const { isLoggedIn } = useAuth();
  const params = useParams();
  const discussionId = params.discussionId as string;

  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [error, setError] = useState("");

  const currentUsername =
    typeof window !== "undefined"
      ? localStorage.getItem("username") || "You"
      : "You";

  useEffect(() => {
    const loadDiscussionPage = async () => {
      setLoading(true);
      setError("");

      try {
        const discussionResponse = await fetch(
          `/api/discussions/${encodeURIComponent(discussionId)}`
        );

        if (!discussionResponse.ok) {
          setError("Discussion not found.");
          setLoading(false);
          return;
        }

        const discussionData = await discussionResponse.json();
        setDiscussion(discussionData);

        const commentsResponse = await fetch(
          `/api/discussions/${encodeURIComponent(discussionId)}/comments`
        );

        if (commentsResponse.ok) {
          const commentsData = await commentsResponse.json();
          setComments(commentsData);
        } else {
          setComments([]);
        }
      } catch (err) {
        setError("Failed to load discussion.");
      } finally {
        setLoading(false);
      }
    };

    void loadDiscussionPage();
  }, [discussionId]);

  const handleAddComment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setCommentLoading(true);

    try {
      const response = await fetch(
        `/api/discussions/${encodeURIComponent(discussionId)}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            authorName: currentUsername,
            body: commentText.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return;
      }

      setComments((prev) => [...prev, data]);
      setCommentText("");
    } catch (err) {
      console.error("Failed to post comment:", err);
    } finally {
      setCommentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <p className="text-sm text-slate-500">Loading discussion...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!discussion || error) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">
            Discussion not found
          </h1>
          <p className="mt-3 text-slate-600">
            {error || "We couldn&apos;t find this discussion page."}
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

  const displayBody = discussion.content || discussion.description || "";
  const displayVotes = discussion.votes ?? discussion.likes ?? 0;
  const displayTime = discussion.timeDate || discussion.createdAt || "Recently";

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href={`/courses/${encodeURIComponent(discussion.relatedCourse)}`}
          className="mb-6 inline-block text-sm font-medium text-[#BA0C2F] hover:underline"
        >
          ← Back to {discussion.relatedCourse}
        </Link>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#BA0C2F]">
            {discussion.relatedCourse}
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            {discussion.title}
          </h1>

          <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
            <span>Posted by {discussion.author}</span>
            <span>•</span>
            <span>{displayTime}</span>
            <span>•</span>
            <span>{displayVotes} votes</span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {discussion.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#fdf2f4] px-3 py-1 text-xs font-semibold text-[#c10022]"
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="mt-6 text-base leading-8 text-slate-700">
            {displayBody}
          </p>
        </section>

        <section className="mt-8 rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">
            Replies ({comments.length})
          </h2>

          <div className="space-y-4">
            {comments.length > 0 ? (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">{comment.author}</p>
                    <p className="text-sm text-slate-500">
                      {comment.timeDate || comment.createdAt || "Recently"}
                    </p>
                  </div>
                  <p className="mt-3 leading-7 text-slate-700">{comment.body}</p>
                </div>
              ))
            ) : (
              <div className="rounded-2xl bg-slate-50 p-5 text-slate-500">
                No replies yet.
              </div>
            )}
          </div>

          {isLoggedIn ? (
            <form onSubmit={handleAddComment} className="mt-8">
              <label
                htmlFor="comment"
                className="mb-2 block text-sm font-semibold text-slate-900"
              >
                Leave a reply
              </label>
              <textarea
                id="comment"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={4}
                placeholder="Write your comment here..."
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
              />
              <button
                type="submit"
                disabled={commentLoading}
                className="mt-4 rounded-lg bg-[#BA0C2F] px-6 py-3 font-semibold text-white transition hover:bg-[#980a26] disabled:opacity-60"
              >
                {commentLoading ? "Posting..." : "Post Comment"}
              </button>
            </form>
          ) : (
            <div className="mt-8 rounded-2xl border border-yellow-300 bg-yellow-50 p-5">
              <p className="font-semibold text-yellow-900">
                You can view this discussion, but you need to log in to reply.
              </p>
              <Link
                href="/login"
                className="mt-3 inline-block rounded-lg bg-yellow-500 px-4 py-2 font-semibold text-white transition hover:bg-yellow-600"
              >
                Log In to Comment
              </Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}