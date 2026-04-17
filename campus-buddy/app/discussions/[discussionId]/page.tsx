"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../AuthProvider";
import { useParams } from "next/navigation";

const discussionData = [
  {
    id: "csci-1301-loops",
    courseCode: "CSCI 1301",
    courseName: "Introduction to Programming",
    title: "Need help with Java loops",
    description:
      "I am stuck on nested for loops in the CSCI 1301 lab. Can someone share a simple example?",
    author: "Alex W.",
    timeAgo: "45m ago",
    votes: 12,
    tags: ["Java", "Loops"],
    comments: [
      {
        id: "loop-comment-1",
        author: "Jordan",
        body: "Try writing the outer loop first, then think about what should repeat inside.",
        timestamp: "30m ago",
      },
      {
        id: "loop-comment-2",
        author: "Ava",
        body: "It helped me to draw a small table of row and column values before coding it.",
        timestamp: "18m ago",
      },
    ],
  },
  {
    id: "csci-1301-recursion",
    courseCode: "CSCI 1301",
    courseName: "Introduction to Programming",
    title: "Best resources for studying recursion",
    description:
      "What is the easiest way to learn recursion before the next quiz?",
    author: "Mia T.",
    timeAgo: "2h ago",
    votes: 18,
    tags: ["Recursion", "Study Tips"],
    comments: [
      {
        id: "recursion-comment-1",
        author: "Leo",
        body: "Start with base case and smallest example first. That made it click for me.",
        timestamp: "1h ago",
      },
    ],
  },
  {
    id: "csci-1302-project-idea",
    courseCode: "CSCI 1302",
    courseName: "Software Development",
    title: "Project idea for software development",
    description:
      "Does anyone have a good project idea for CSCI 1302 that uses APIs?",
    author: "Jordan S.",
    timeAgo: "1h ago",
    votes: 8,
    tags: ["Projects", "APIs"],
    comments: [
      {
        id: "api-comment-1",
        author: "Nina",
        body: "A campus event finder or weather dashboard could be a nice API project.",
        timestamp: "25m ago",
      },
    ],
  },
  {
    id: "csci-2670-linked-lists",
    courseCode: "CSCI 2670",
    courseName: "Data Structures",
    title: "Help understanding linked lists",
    description:
      "Can someone explain the difference between singly and doubly linked lists?",
    author: "Sam K.",
    timeAgo: "3h ago",
    votes: 10,
    tags: ["Data Structures", "Linked Lists"],
    comments: [
      {
        id: "list-comment-1",
        author: "Maya",
        body: "Singly linked lists only move forward, while doubly linked lists can move both ways.",
        timestamp: "50m ago",
      },
    ],
  },
];

export default function DiscussionDetailPage() {
  const { isLoggedIn } = useAuth();
  const params = useParams();
  const discussionId = decodeURIComponent(params.discussionId as string);

  const discussion = discussionData.find((item) => item.id === discussionId);

  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(discussion?.comments ?? []);

  const currentUsername =
    typeof window !== "undefined"
      ? localStorage.getItem("username") || "You"
      : "You";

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
      </div>
    );
  }

  const handleAddComment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment = {
      id: `${discussion.id}-${Date.now()}`,
      author: currentUsername,
      body: commentText.trim(),
      timestamp: "Just now",
    };

    setComments((prev) => [...prev, newComment]);
    setCommentText("");
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href={`/courses/${encodeURIComponent(discussion.courseCode)}`}
          className="mb-6 inline-block text-sm font-medium text-[#BA0C2F] hover:underline"
        >
          ← Back to {discussion.courseCode}
        </Link>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#BA0C2F]">
            {discussion.courseCode} · {discussion.courseName}
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            {discussion.title}
          </h1>

          <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
            <span>Posted by {discussion.author}</span>
            <span>•</span>
            <span>{discussion.timeAgo}</span>
            <span>•</span>
            <span>{discussion.votes} votes</span>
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
            {discussion.description}
          </p>
        </section>

        <section className="mt-8 rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">
            Replies ({comments.length})
          </h2>

          <div className="space-y-4">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900">{comment.author}</p>
                  <p className="text-sm text-slate-500">{comment.timestamp}</p>
                </div>
                <p className="mt-3 leading-7 text-slate-700">{comment.body}</p>
              </div>
            ))}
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
                className="mt-4 rounded-lg bg-[#BA0C2F] px-6 py-3 font-semibold text-white transition hover:bg-[#980a26]"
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
    </div>
  );
}