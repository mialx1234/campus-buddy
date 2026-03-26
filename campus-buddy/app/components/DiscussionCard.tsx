import React from "react";
import { ArrowBigUp } from "lucide-react";

interface DiscussionCardProps {
  title: string;
  description: string;
  author: string;
  timeAgo: string;
  commentCount: number;
  votes: number;
  tags: string[];
}

const DiscussionCard = ({
  title,
  description,
  author,
  timeAgo,
  commentCount,
  votes,
  tags,
}: DiscussionCardProps) => {
  return (
    <div className="flex gap-6 p-8 bg-white border border-gray-100 rounded-[2rem] shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex flex-col items-center gap-1 text-gray-800">
        <button className="rounded-md p-1 transition hover:bg-gray-100">
          <ArrowBigUp className="h-8 w-8 text-[#ba1a30]" />
        </button>
        <span className="text-xl font-bold">{votes}</span>
      </div>

      <div className="flex-1">
        <h2 className="mb-3 text-[20px] font-bold text-[#0f172a]">{title}</h2>

        <p className="mb-5 text-lg text-[#64748b]">{description}</p>

        <div className="mb-5 flex items-center gap-4 text-base text-[#64748b]">
          <span className="font-semibold text-[#ba1a30]">{author}</span>
          <span>{timeAgo}</span>
          <span>{commentCount} comments</span>
        </div>

        <div className="flex gap-3">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-[#fef2f2] px-4 py-1.5 text-sm font-bold text-[#ba1a30]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DiscussionCard;