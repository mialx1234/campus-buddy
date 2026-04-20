"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../AuthProvider";
import { useParams } from "next/navigation";
import Footer from "../../components/Footer";

type DiscussionApiItem = {
  id: string;
  title: string;
  description?: string;
  content?: string;
  author: string;
  timeDate?: string;
  createdAt?: string;
  votes?: number;
  likes?: number;
  comments?: number;
  tags?: string[];
  relatedCourse?: string;
};

type CommentApiItem = {
  id: string;
  author: string;
  body: string;
  timeDate?: string;
  createdAt?: string;
};

type Comment = {
  id: string;
  author: string;
  body: string;
  timestamp: string;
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

export default function DiscussionDetailPage() {
  const { isLoggedIn } = useAuth();
  const params = useParams();
  const discussionId = decodeURIComponent(params.discussionId as string);

  const [isLoading, setIsLoading] = useState(true);
  const [discussion, setDiscussion] = useState<DiscussionApiItem | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentCount, setCommentCount] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    const loadDiscussion = async () => {
      setIsLoading(true);
      try {
        const [discussionResponse, commentsResponse] = await Promise.all([
          fetch(`/api/discussions/${encodeURIComponent(discussionId)}`),
          fetch(`/api/discussions/${encodeURIComponent(discussionId)}/comments`),
        ]);

        if (!discussionResponse.ok) {
          setDiscussion(null);
          setComments([]);
          setCommentCount(0);
          return;
        }

        const discussionData =
          (await discussionResponse.json()) as DiscussionApiItem;

        setDiscussion(discussionData);
        setCommentCount(
          typeof discussionData?.comments === "number"
            ? discussionData.comments
            : 0
        );

        if (commentsResponse.ok) {
          const commentsData = await commentsResponse.json();
          const mapped: Comment[] = Array.isArray(commentsData)
            ? (commentsData as CommentApiItem[]).map((comment) => ({
                id: String(comment.id),
                author: comment.author,
                body: comment.body,
                timestamp: formatTimeAgo(
                  comment.timeDate ?? comment.createdAt
                ),
              }))
            : [];

          setComments(mapped);
          setCommentCount((current) => (current === 0 ? mapped.length : current));
        } else {
          setComments([]);
        }
      } catch {
        setDiscussion(null);
        setComments([]);
        setCommentCount(0);
      } finally {
        setIsLoading(false);
      }
    };

    void loadDiscussion();
  }, [discussionId]);

  const courseCode = useMemo(
    () => discussion?.relatedCourse?.trim(),
    [discussion?.relatedCourse]
  );

  const handleAddComment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCommentError("");

    const trimmedComment = commentText.trim();
    if (!trimmedComment) return;

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token")
          : null;

      if (!token) {
        setCommentError("You must be logged in to comment.");
        return;
      }

      setCommentLoading(true);

      const response = await fetch(
        `/api/discussions/${encodeURIComponent(discussionId)}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            body: trimmedComment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setCommentError(data.message || "Failed to add comment.");
        return;
      }

      const created = data as CommentApiItem;
      const newComment: Comment = {
        id: String(created.id),
        author: created.author,
        body: created.body,
        timestamp: formatTimeAgo(created.timeDate ?? created.createdAt),
      };

      setComments((prev) => [...prev, newComment]);
      setCommentCount((prev) => prev + 1);
      setCommentText("");
    } catch {
      setCommentError("Something went wrong. Please try again.");
    } finally {
      setCommentLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">
            Loading discussion...
          </h1>
        </main>
        <Footer />
      </div>
    );
  }

  if (!discussion) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">
            Discussion not found
          </h1>
          <p className="mt-3 text-slate-600">
            We couldn&apos;t find this discussion page.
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

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href={
            courseCode ? `/courses/${encodeURIComponent(courseCode)}` : "/courses"
          }
          className="mb-6 inline-block text-sm font-medium text-[#BA0C2F] hover:underline"
        >
          {courseCode ? `← Back to ${courseCode}` : "← Back to Courses"}
        </Link>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#BA0C2F]">
            {courseCode ? `${courseCode} Discussion` : "Campus Discussion"}
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            {discussion.title}
          </h1>

          <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
            <span>Posted by {discussion.author}</span>
            <span>•</span>
            <span>{formatTimeAgo(discussion.timeDate ?? discussion.createdAt)}</span>
            <span>•</span>
            <span>{discussion.votes ?? discussion.likes ?? 0} votes</span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {(discussion.tags ?? []).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#fdf2f4] px-3 py-1 text-xs font-semibold text-[#c10022]"
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="mt-6 text-base leading-8 text-slate-700">
            {discussion.description ?? discussion.content ?? ""}
          </p>
        </section>

        <section className="mt-8 rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">
            Replies ({commentCount})
          </h2>

          <div className="space-y-4">
            {comments.length > 0 ? (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">
                      {comment.author}
                    </p>
                    <p className="text-sm text-slate-500">{comment.timestamp}</p>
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

              {commentError && (
                <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {commentError}
                </div>
              )}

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