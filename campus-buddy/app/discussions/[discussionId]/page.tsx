"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../AuthProvider";
import { useParams, useRouter } from "next/navigation";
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
  const router = useRouter();
  const discussionId = decodeURIComponent(params.discussionId as string);

  const [isLoading, setIsLoading] = useState(true);
  const [discussion, setDiscussion] = useState<DiscussionApiItem | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentCount, setCommentCount] = useState(0);
  const [commentText, setCommentText] = useState("");

  const [isEditingDiscussion, setIsEditingDiscussion] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [discussionActionError, setDiscussionActionError] = useState("");
  const [isSavingDiscussion, setIsSavingDiscussion] = useState(false);
  const [isDeletingDiscussion, setIsDeletingDiscussion] = useState(false);

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentBody, setEditCommentBody] = useState("");
  const [commentActionError, setCommentActionError] = useState("");
  const [isSavingComment, setIsSavingComment] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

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

        const discussionData = (await discussionResponse.json()) as DiscussionApiItem;
        setDiscussion(discussionData);
        setEditTitle(discussionData.title ?? "");
        setEditDescription(discussionData.description ?? discussionData.content ?? "");
        setCommentCount(typeof discussionData?.comments === "number" ? discussionData.comments : 0);

        if (commentsResponse.ok) {
          const commentsData = await commentsResponse.json();
          const mapped: Comment[] = Array.isArray(commentsData)
            ? (commentsData as CommentApiItem[]).map((comment) => ({
                id: String(comment.id),
                author: comment.author,
                body: comment.body,
                timestamp: formatTimeAgo(comment.timeDate ?? comment.createdAt),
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

  const currentUsername =
    typeof window !== "undefined"
      ? localStorage.getItem("username") || "You"
      : "You";

  const courseCode = useMemo(() => discussion?.relatedCourse?.trim(), [discussion?.relatedCourse]);

  const canManageDiscussion =
    isLoggedIn && !!discussion && discussion.author.trim() === currentUsername.trim();

  const handleAddComment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author: currentUsername, body: commentText.trim() }),
      });

      if (!response.ok) {
        return;
      }

      const created = (await response.json()) as CommentApiItem;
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
      return;
    }
  };

  const handleSaveDiscussion = async () => {
    if (!discussion) return;
    if (!editTitle.trim() || !editDescription.trim()) {
      setDiscussionActionError("Title and discussion content cannot be empty.");
      return;
    }

    setIsSavingDiscussion(true);
    setDiscussionActionError("");

    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-username": currentUsername,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setDiscussionActionError(data.message || "Failed to update discussion.");
        return;
      }

      setDiscussion(data as DiscussionApiItem);
      setIsEditingDiscussion(false);
    } catch {
      setDiscussionActionError("Something went wrong while updating the discussion.");
    } finally {
      setIsSavingDiscussion(false);
    }
  };

  const handleDeleteDiscussion = async () => {
    if (!discussion) return;

    const confirmed = window.confirm("Are you sure you want to delete this discussion?");
    if (!confirmed) return;

    setIsDeletingDiscussion(true);
    setDiscussionActionError("");

    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}`, {
        method: "DELETE",
        headers: {
          "x-username": currentUsername,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setDiscussionActionError(data.message || "Failed to delete discussion.");
        return;
      }

      router.push(courseCode ? `/courses/${encodeURIComponent(courseCode)}` : "/courses");
      router.refresh();
    } catch {
      setDiscussionActionError("Something went wrong while deleting the discussion.");
    } finally {
      setIsDeletingDiscussion(false);
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(discussion?.title ?? "");
    setEditDescription(discussion?.description ?? discussion?.content ?? "");
    setDiscussionActionError("");
    setIsEditingDiscussion(false);
  };

  const handleStartEditComment = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditCommentBody(comment.body);
    setCommentActionError("");
  };

  const handleCancelEditComment = () => {
    setEditingCommentId(null);
    setEditCommentBody("");
    setCommentActionError("");
  };

  const handleSaveComment = async (commentId: string) => {
    if (!editCommentBody.trim()) {
      setCommentActionError("Comment cannot be empty.");
      return;
    }

    setIsSavingComment(true);
    setCommentActionError("");

    try {
      const response = await fetch(
        `/api/discussions/${encodeURIComponent(discussionId)}/comments/${encodeURIComponent(commentId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-username": currentUsername,
          },
          body: JSON.stringify({
            body: editCommentBody.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setCommentActionError(data.message || "Failed to update comment.");
        return;
      }

      const updated = data as CommentApiItem;
      setComments((prev) =>
        prev.map((comment) =>
          comment.id === commentId
            ? {
                ...comment,
                body: updated.body,
                timestamp: formatTimeAgo(updated.timeDate ?? updated.createdAt),
              }
            : comment
        )
      );

      setEditingCommentId(null);
      setEditCommentBody("");
    } catch {
      setCommentActionError("Something went wrong while updating the comment.");
    } finally {
      setIsSavingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this comment?");
    if (!confirmed) return;

    setDeletingCommentId(commentId);
    setCommentActionError("");

    try {
      const response = await fetch(
        `/api/discussions/${encodeURIComponent(discussionId)}/comments/${encodeURIComponent(commentId)}`,
        {
          method: "DELETE",
          headers: {
            "x-username": currentUsername,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setCommentActionError(data.message || "Failed to delete comment.");
        return;
      }

      setComments((prev) => prev.filter((comment) => comment.id !== commentId));
      setCommentCount((prev) => Math.max(prev - 1, 0));

      if (editingCommentId === commentId) {
        setEditingCommentId(null);
        setEditCommentBody("");
      }
    } catch {
      setCommentActionError("Something went wrong while deleting the comment.");
    } finally {
      setDeletingCommentId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-900">Loading discussion...</h1>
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
          <h1 className="text-3xl font-bold text-slate-900">Discussion not found</h1>
          <p className="mt-3 text-slate-600">We couldn&apos;t find this discussion page.</p>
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
          href={courseCode ? `/courses/${encodeURIComponent(courseCode)}` : "/courses"}
          className="mb-6 inline-block text-sm font-medium text-[#BA0C2F] hover:underline"
        >
          {courseCode ? `← Back to ${courseCode}` : "← Back to Courses"}
        </Link>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#BA0C2F]">
            {courseCode ? `${courseCode} Discussion` : "Campus Discussion"}
          </p>

          {isEditingDiscussion ? (
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                  Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                  Discussion
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={6}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
                />
              </div>
            </div>
          ) : (
            <>
              <h1 className="mt-2 text-4xl font-bold text-slate-900">{discussion.title}</h1>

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
            </>
          )}

          {canManageDiscussion && (
            <div className="mt-6 flex flex-wrap gap-3">
              {isEditingDiscussion ? (
                <>
                  <button
                    type="button"
                    onClick={handleSaveDiscussion}
                    disabled={isSavingDiscussion}
                    className="rounded-lg bg-[#BA0C2F] px-5 py-3 font-semibold text-white transition hover:bg-[#980a26] disabled:opacity-60"
                  >
                    {isSavingDiscussion ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:border-[#BA0C2F] hover:text-[#BA0C2F]"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDiscussionActionError("");
                      setIsEditingDiscussion(true);
                    }}
                    className="rounded-lg bg-[#BA0C2F] px-5 py-3 font-semibold text-white transition hover:bg-[#980a26]"
                  >
                    Edit Post
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteDiscussion}
                    disabled={isDeletingDiscussion}
                    className="rounded-lg border border-red-300 bg-white px-5 py-3 font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    {isDeletingDiscussion ? "Deleting..." : "Delete Post"}
                  </button>
                </>
              )}
            </div>
          )}

          {discussionActionError && (
            <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {discussionActionError}
            </div>
          )}
        </section>

        <section className="mt-8 rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">
            Replies ({commentCount})
          </h2>

          <div className="space-y-4">
            {comments.length > 0 ? (
              comments.map((comment) => {
                const canManageComment =
                  isLoggedIn && comment.author.trim() === currentUsername.trim();
                const isEditingThisComment = editingCommentId === comment.id;

                return (
                  <div
                    key={comment.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-900">{comment.author}</p>
                      <p className="text-sm text-slate-500">{comment.timestamp}</p>
                    </div>

                    {isEditingThisComment ? (
                      <div className="mt-3">
                        <textarea
                          value={editCommentBody}
                          onChange={(e) => setEditCommentBody(e.target.value)}
                          rows={4}
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
                        />
                        <div className="mt-3 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleSaveComment(comment.id)}
                            disabled={isSavingComment}
                            className="rounded-lg bg-[#BA0C2F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#980a26] disabled:opacity-60"
                          >
                            {isSavingComment ? "Saving..." : "Save Comment"}
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEditComment}
                            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#BA0C2F] hover:text-[#BA0C2F]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-3 leading-7 text-slate-700">{comment.body}</p>
                    )}

                    {canManageComment && !isEditingThisComment && (
                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleStartEditComment(comment)}
                          className="rounded-lg bg-[#BA0C2F] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#980a26]"
                        >
                          Edit Comment
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          disabled={deletingCommentId === comment.id}
                          className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                        >
                          {deletingCommentId === comment.id ? "Deleting..." : "Delete Comment"}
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

          {commentActionError && (
            <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {commentActionError}
            </div>
          )}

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
                className="mt-4 rounded-lg bg-[#BA0C2F] px-6 py-3 font-semibold text-white transition hover:bg-[#980a26] disabled:opacity-60"
              >
                Post Comment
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