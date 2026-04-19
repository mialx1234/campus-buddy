"use client";

import Image from "next/image";
import { MessageCircle, ArrowUp } from "lucide-react";

interface DiscussionCardProps {
  title: string;
  description: string;
  author: string;
  timeAgo: string;
  commentCount: number;
  votes: number;
  tags: string[];
  onClick?: () => void;
}

const DiscussionCard = ({
  title,
  description,
  author,
  timeAgo,
  commentCount,
  votes,
  tags,
  onClick,
}: DiscussionCardProps) => {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer rounded-[2rem] border border-gray-200 border-l-[6px] border-l-[#BA0C2F] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/images/profile-placeholder.png"
            width={44}
            height={44}
            alt={`${author} profile`}
            className="h-11 w-11 rounded-full object-cover"
          />

          <div>
            <p className="text-sm font-semibold text-[#111827]">{author}</p>
            <p className="text-xs text-[#6b7280]">{timeAgo}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-sm font-semibold text-[#6b7280]">
          <ArrowUp className="h-4 w-4 text-[#BA0C2F]" />
          <span>{votes}</span>
        </div>
      </div>

      <h3 className="text-xl font-bold text-[#0f172a]">{title}</h3>

      <p className="mt-3 text-base leading-7 text-[#4b5563]">{description}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-[#fdf2f4] px-3 py-1 text-xs font-semibold text-[#BA0C2F]"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm text-[#6b7280]">
        <MessageCircle className="h-4 w-4 text-[#BA0C2F]" />
        <span>{commentCount} comments</span>
      </div>
    </div>
  );
};

export default DiscussionCard;