"use client";

import { useState } from "react";
import { ThumbsUp, Star, MessageCircle } from "lucide-react";

interface ReviewReply {
  id: string;
  author: string;
  body: string;
  timeAgo: string;
}

interface ReviewCardProps {
  title: string;
  description: string;
  author: string;
  timeAgo: string;
  rating: number;
  tags: string[];
  initialLikes?: number;
  initialReplies?: ReviewReply[];
  canReply?: boolean;
}

export default function ReviewCard({
  title,
  description,
  author,
  timeAgo,
  rating,
  tags,
  initialLikes = 0,
  initialReplies = [],
  canReply = false,
}: ReviewCardProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replies, setReplies] = useState<ReviewReply[]>(initialReplies);

  const handleLike = () => {
    if (liked) {
      setLikes((prev) => prev - 1);
      setLiked(false);
    } else {
      setLikes((prev) => prev + 1);
      setLiked(true);
    }
  };

  const handleReplySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    const newReply: ReviewReply = {
      id: String(Date.now()),
      author: "You",
      body: replyText.trim(),
      timeAgo: "Just now",
    };

    setReplies((prev) => [...prev, newReply]);
    setReplyText("");
    setShowReplies(true);
  };

  return (
    <div className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex-1">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-[#fdf2f4] px-3 py-1 text-sm font-semibold text-[#c10022]">
              <Star className="h-4 w-4 fill-[#c10022]" />
              <span>{rating.toFixed(1)}</span>
            </div>
            <p className="text-sm text-slate-500">
              {author} · {timeAgo}
            </p>
          </div>

          <h3 className="text-xl font-bold text-slate-900">{title}</h3>
          <p className="mt-3 leading-7 text-slate-700">{description}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={handleLike}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              liked
                ? "border-[#c10022] bg-[#fdf2f4] text-[#c10022]"
                : "border-gray-200 bg-white text-slate-600 hover:border-[#c10022] hover:text-[#c10022]"
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>{likes}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowReplies((prev) => !prev)}
            className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-[#c10022] hover:text-[#c10022]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{replies.length}</span>
          </button>
        </div>
      </div>

      {showReplies && (
        <div className="mt-6 border-t border-gray-200 pt-5">
          <div className="space-y-3">
            {replies.length > 0 ? (
              replies.map((reply) => (
                <div
                  key={reply.id}
                  className="rounded-2xl bg-slate-50 px-4 py-3"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {reply.author}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">
                    {reply.body}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{reply.timeAgo}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No replies yet.</p>
            )}
          </div>

          {canReply && (
            <form onSubmit={handleReplySubmit} className="mt-4">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={3}
                placeholder="Write a reply..."
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#BA0C2F] focus:ring-2 focus:ring-[#BA0C2F]/10"
              />
              <button
                type="submit"
                className="mt-3 rounded-lg bg-[#BA0C2F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#980a26]"
              >
                Post Reply
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}