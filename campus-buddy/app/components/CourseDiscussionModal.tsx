"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useSession } from "next-auth/react";

interface Comment {
  id: string;
  author: string;
  body: string;
  timestamp: string;
}

interface DiscussionPost {
  id: string;
  title: string;
  description: string;
  author: string;
  timeAgo: string;
  comments: number;
  votes: number;
  tags: string[];
}

interface CourseDiscussionModalProps {
  courseCode: string;
  courseName: string;
  discussions: DiscussionPost[];
  selectedDiscussionId: string | null;
  commentsByDiscussion: Record<string, Comment[]>;
  currentUsername: string;
  onClose: () => void;
  onSelectDiscussion: (id: string) => void;
  onAddComment: (discussionId: string, body: string) => void;
  onCreateDiscussion: (
    courseCode: string,
    title: string,
    description: string
  ) => void;
  onDeleteDiscussion: (discussionId: string) => void;
  onDeleteComment: (discussionId: string, commentId: string) => void;
}

export default function CourseDiscussionModal({
  courseCode,
  courseName,
  discussions,
  selectedDiscussionId,
  commentsByDiscussion,
  currentUsername,
  onClose,
  onSelectDiscussion,
  onAddComment,
  onCreateDiscussion,
  onDeleteDiscussion,
  onDeleteComment,
}: CourseDiscussionModalProps) {
  const [commentText, setCommentText] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const { status } = useSession();
  const isLoggedIn = status === "authenticated";

  const selectedDiscussion = useMemo(
    () => discussions.find((discussion) => discussion.id === selectedDiscussionId),
    [discussions, selectedDiscussionId]
  );

  const commentCount = selectedDiscussion
    ? commentsByDiscussion[selectedDiscussion.id]?.length ?? selectedDiscussion.comments
    : 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDiscussion || !commentText.trim()) return;
    onAddComment(selectedDiscussion.id, commentText.trim());
    setCommentText("");
  };

  const handleCreateDiscussion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    onCreateDiscussion(courseCode, newTitle.trim(), newDescription.trim());
    setNewTitle("");
    setNewDescription("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl md:h-[85vh] md:flex-row">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-700 transition hover:bg-slate-200"
          aria-label="Close discussion modal"
        >
          <X className="h-5 w-5" />
        </button>

        <aside className="h-1/3 overflow-y-auto border-b border-slate-200 p-5 md:h-full md:w-[34%] md:border-r md:border-b-0">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              {courseCode}
            </p>
            <h2 className="text-2xl font-bold text-slate-900">
              {courseName} discussions
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Click a post to view and reply instantly.
            </p>
          </div>

          {!isLoggedIn ? (
            <div className="mb-5 rounded-3xl border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-900">
              <p className="font-semibold">Sign in to post a new discussion.</p>
              <p className="mt-2 text-sm text-slate-700">
                You can still browse existing discussions, but you must be logged
                in to create or reply.
              </p>
              <Link
                href="/login"
                className="mt-3 inline-flex items-center justify-center rounded-full bg-yellow-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-yellow-600"
              >
                Log in to participate
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleCreateDiscussion}
              className="mb-5 rounded-3xl border border-slate-200 bg-slate-50 p-4"
            >
              <h3 className="text-sm font-semibold text-slate-900">
                Start a new discussion
              </h3>
              <input
                value={newTitle}
                onChange={(event) => setNewTitle(event.target.value)}
                placeholder="Discussion title"
                className="mt-3 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-uga-red focus:ring-2 focus:ring-uga-red/10"
                required
              />
              <textarea
                value={newDescription}
                onChange={(event) => setNewDescription(event.target.value)}
                placeholder="Describe your question or topic..."
                rows={3}
                className="mt-3 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-uga-red focus:ring-2 focus:ring-uga-red/10"
              />
              <button
                type="submit"
                className="mt-3 inline-flex items-center justify-center rounded-full bg-uga-red px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#9f1321]"
              >
                Post Discussion
              </button>
            </form>
          )}

          <div className="space-y-4">
            {discussions.map((discussion) => {
              const discussionComments =
                commentsByDiscussion[discussion.id]?.length ?? discussion.comments;

              return (
                <button
                  key={discussion.id}
                  type="button"
                  onClick={() => onSelectDiscussion(discussion.id)}
                  className={`w-full rounded-3xl border p-4 text-left transition ${
                    discussion.id === selectedDiscussionId
                      ? "border-uga-red bg-uga-red/10"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {discussion.title}
                    </h3>
                    <span className="text-xs text-slate-500">
                      {discussion.timeAgo}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {discussion.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{discussionComments} comments</span>
                    <span>{discussion.votes} votes</span>
                    {discussion.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-100 px-2 py-1"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="flex h-full flex-1 flex-col overflow-hidden p-5">
          {!selectedDiscussion ? (
            <div className="m-auto text-center">
              <p className="text-xl font-semibold text-slate-900">
                Select a discussion to reply to
              </p>
              <p className="mt-3 text-sm text-slate-600">
                You can add comments instantly and see them appear in real time.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {selectedDiscussion.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Started by {selectedDiscussion.author}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="rounded-3xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
                    {commentCount} comments
                  </div>
                  {isLoggedIn && selectedDiscussion.author === currentUsername && (
                    <button
                      type="button"
                      onClick={() => onDeleteDiscussion(selectedDiscussion.id)}
                      className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      Remove discussion
                    </button>
                  )}
                </div>
              </div>

              <div className="mb-5 overflow-y-auto border-y border-slate-200 py-4">
                <p className="whitespace-pre-line text-sm leading-7 text-slate-700">
                  {selectedDiscussion.description}
                </p>
              </div>

              <div className="flex-1 overflow-y-auto pr-1">
                {(commentsByDiscussion[selectedDiscussion.id] ?? []).map((comment) => (
                  <div
                    key={comment.id}
                    className="mb-4 rounded-3xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {comment.author}
                        </p>
                        <p className="text-xs text-slate-500">
                          {comment.timestamp}
                        </p>
                      </div>
                      {isLoggedIn && comment.author === currentUsername && (
                        <button
                          type="button"
                          onClick={() =>
                            onDeleteComment(selectedDiscussion.id, comment.id)
                          }
                          className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-700">
                      {comment.body}
                    </p>
                  </div>
                ))}
              </div>

              {isLoggedIn ? (
                <form
                  onSubmit={handleSubmit}
                  className="mt-4 rounded-3xl border border-slate-200 bg-slate-50 p-4"
                >
                  <label
                    htmlFor="comment"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Leave a comment
                  </label>
                  <textarea
                    id="comment"
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    rows={4}
                    className="mt-2 w-full rounded-3xl border border-slate-300 bg-white p-4 text-sm text-slate-900 outline-none transition focus:border-uga-red focus:ring-2 focus:ring-uga-red/10"
                    placeholder="Write your reply here..."
                  />
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <div className="text-xs text-slate-500">
                      Your comment will appear instantly after posting.
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                      Post Comment
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-4 rounded-3xl border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-900">
                  <p className="font-semibold">Sign in to reply.</p>
                  <p className="mt-2 text-slate-700">
                    Comments are visible to everyone, but only signed-in students
                    can post replies.
                  </p>
                  <Link
                    href="/login"
                    className="mt-3 inline-flex items-center justify-center rounded-full bg-yellow-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-yellow-600"
                  >
                    Log in to reply
                  </Link>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}