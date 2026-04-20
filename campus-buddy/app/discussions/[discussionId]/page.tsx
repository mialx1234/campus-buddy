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
  updatedAt?: string;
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

  const [editingDiscussion, setEditingDiscussion] = useState(false);
  const [editedDiscussionTitle, setEditedDiscussionTitle] = useState("");
  const [editedDiscussionBody, setEditedDiscussionBody] = useState("");
  const [discussionActionError, setDiscussionActionError] = useState("");
  const [discussionActionLoading, setDiscussionActionLoading] = useState(false);

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editedCommentText, setEditedCommentText] = useState("");

  const currentUsername =
    typeof window !== "undefined" ? localStorage.getItem("username") || "" : "";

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
                  comment.timeDate ?? comment.createdAt ?? comment.updatedAt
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
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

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
        timestamp: formatTimeAgo(
          created.timeDate ?? created.createdAt ?? created.updatedAt
        ),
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

  const handleDeleteComment = async (commentId: string) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setCommentError("You must be logged in to delete a comment.");
        return;
      }

      const res = await fetch(
        `/api/discussions/${discussionId}/comments/${commentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setCommentError(data?.message || "Failed to delete comment.");
        return;
      }

      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setCommentCount((prev) => Math.max(prev - 1, 0));
    } catch {
      setCommentError("Delete failed.");
    }
  };

  const handleEditComment = async (commentId: string) => {
    const trimmed = editedCommentText.trim();
    if (!trimmed) {
      setCommentError("Comment body cannot be empty.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setCommentError("You must be logged in to edit a comment.");
        return;
      }

      const res = await fetch(
        `/api/discussions/${discussionId}/comments/${commentId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            body: trimmed,
          }),
        }
      );

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setCommentError(data?.message || "Failed to edit comment.");
        return;
      }

      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? {
                ...c,
                body: trimmed,
                timestamp: formatTimeAgo(data?.updatedAt ?? data?.createdAt),
              }
            : c
        )
      );

      setEditingCommentId(null);
      setEditedCommentText("");
      setCommentError("");
    } catch {
      setCommentError("Edit failed.");
    }
  };

  const handleStartEditDiscussion = () => {
    if (!discussion) return;

    setEditedDiscussionTitle(discussion.title);
    setEditedDiscussionBody(discussion.description ?? discussion.content ?? "");
    setDiscussionActionError("");
    setEditingDiscussion(true);
  };

  const handleEditDiscussion = async () => {
    if (!discussion) return;

    const trimmedTitle = editedDiscussionTitle.trim();
    const trimmedBody = editedDiscussionBody.trim();

    if (!trimmedTitle || !trimmedBody) {
      setDiscussionActionError("Title and discussion body cannot be empty.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setDiscussionActionError(
          "You must be logged in to edit this discussion."
        );
        return;
      }

      setDiscussionActionLoading(true);
      setDiscussionActionError("");

      const res = await fetch(`/api/discussions/${discussionId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: trimmedTitle,
          content: trimmedBody,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setDiscussionActionError(data.message || "Failed to update discussion.");
        return;
      }

      setDiscussion((prev) =>
        prev
          ? {
              ...prev,
              title: data.title,
              description: data.description ?? data.content ?? "",
              content: data.content ?? data.description ?? "",
            }
          : prev
      );

      setEditingDiscussion(false);
    } catch {
      setDiscussionActionError(
        "Something went wrong while updating the discussion."
      );
    } finally {
      setDiscussionActionLoading(false);
    }
  };

  const handleDeleteDiscussion = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setDiscussionActionError(
          "You must be logged in to delete this discussion."
        );
        return;
      }

      const res = await fetch(`/api/discussions/${discussionId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setDiscussionActionError(data?.message || "Failed to delete discussion.");
        return;
      }

      window.location.href = "/courses";
    } catch {
      setDiscussionActionError(
        "Something went wrong while deleting the discussion."
      );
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

          {editingDiscussion ? (
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                  Title
                </label>
                <input
                  type="text"
                  value={editedDiscussionTitle}
                  onChange={(e) => setEditedDiscussionTitle(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                  Discussion
                </label>
                <textarea
                  value={editedDiscussionBody}
                  onChange={(e) => setEditedDiscussionBody(e.target.value)}
                  rows={6}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
                />
              </div>

              {discussionActionError && (
                <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {discussionActionError}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleEditDiscussion}
                  disabled={discussionActionLoading}
                  className="rounded-lg bg-[#BA0C2F] px-6 py-3 font-semibold text-white transition hover:bg-[#980a26] disabled:opacity-60"
                >
                  {discussionActionLoading ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingDiscussion(false);
                    setDiscussionActionError("");
                  }}
                  className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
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

              {discussion.author === currentUsername && (
                <div className="mt-4 flex gap-4 text-sm">
                  <button
                    type="button"
                    onClick={handleStartEditDiscussion}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Edit Discussion
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteDiscussion}
                    className="font-semibold text-red-600 hover:underline"
                  >
                    Delete Discussion
                  </button>
                </div>
              )}

              {discussionActionError && (
                <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {discussionActionError}
                </div>
              )}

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
            </>
          )}
        </section>

        <section className="mt-8 rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">
            Replies ({commentCount})
          </h2>

          <div className="space-y-4">
            {comments.length > 0 ? (
              comments.map((comment) => {
                const isOwner = comment.author === currentUsername;

                return (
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

                    {editingCommentId === comment.id ? (
                      <>
                        <textarea
                          value={editedCommentText}
                          onChange={(e) => setEditedCommentText(e.target.value)}
                          className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
                          rows={4}
                        />

                        <div className="mt-2 flex gap-3">
                          <button
                            type="button"
                            onClick={() => handleEditComment(comment.id)}
                            className="text-sm font-semibold text-green-600 hover:underline"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCommentId(null);
                              setEditedCommentText("");
                              setCommentError("");
                            }}
                            className="text-sm font-semibold text-gray-500 hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="mt-3 leading-7 text-slate-700">
                        {comment.body}
                      </p>
                    )}

                    {isOwner && (
                      <div className="mt-3 flex gap-3 text-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCommentId(comment.id);
                            setEditedCommentText(comment.body);
                            setCommentError("");
                          }}
                          className="font-semibold text-blue-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          className="font-semibold text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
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