import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
import connectMongoDB from "@/config/mongodb";
import Post from "@/models/postSchema";

const normalizeCode = (value: string) =>
  value.toUpperCase().replace(/[-\s]+/g, " ").trim();

type DiscussionDocument = {
  _id: string;
  title: string;
  content: string;
  authorName: string;
  createdAt?: string;
  updatedAt?: string;
  upvotes?: number;
  tags?: string[];
  courseCode: string;
  commentsCount?: number;
};

const toDiscussion = (post: DiscussionDocument) => ({
  id: String(post._id),
  title: post.title,
  content: post.content,
  description: post.content,
  author: post.authorName,
  timeDate: post.createdAt,
  votes: post.upvotes,
  likes: post.upvotes,
  tags: post.tags ?? [],
  relatedCourse: post.courseCode,
  comments: post.commentsCount ?? 0,
  createdAt: post.createdAt,
  updatedAt: post.updatedAt,
});

const sanitizeTags = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return (value as unknown[])
    .filter((tag: unknown): tag is string => typeof tag === "string")
    .map((tag: string) => tag.trim())
    .filter(Boolean);
};

export async function GET(request: Request) {
  try {
    await connectMongoDB();

    const url = new URL(request.url);
    const courseCode = url.searchParams.get("courseCode")?.trim();
    const tag = url.searchParams.get("tag")?.trim();
    const search = url.searchParams.get("search")?.trim();
    const limitParam = Number(url.searchParams.get("limit") ?? "50");
    const limit = Number.isNaN(limitParam)
      ? 50
      : Math.max(1, Math.min(limitParam, 100));

    const query: Record<string, unknown> = {};

    if (courseCode) {
      query.courseCode = normalizeCode(courseCode);
    }

    if (tag) {
      query.tags = tag;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { authorName: { $regex: search, $options: "i" } },
      ];
    }

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json(posts.map(toDiscussion));
  } catch (error) {
    console.error("Failed to fetch discussions:", error);
    return NextResponse.json(
      { message: "Failed to fetch discussions." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const sessionUser = session.user as {
      id?: string;
      name?: string;
      email?: string;
    };

    const body = await request.json();

    const title = body.title?.trim();
    const content = (body.content ?? body.description)?.trim();
    const courseCode = (body.courseCode ?? body.relatedCourse)?.trim();
    const tags = sanitizeTags(body.tags);

    if (!title || !content || !courseCode) {
      return NextResponse.json(
        {
          message:
            "title, content/description, and related course are required.",
        },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const authorId =
      typeof sessionUser.id === "string" &&
      mongoose.Types.ObjectId.isValid(sessionUser.id)
        ? sessionUser.id
        : undefined;

    const post = await Post.create({
      title,
      content,
      authorName: sessionUser.name ?? "Unknown User",
      author: authorId,
      courseCode: normalizeCode(courseCode),
      course: mongoose.Types.ObjectId.isValid(body.courseId)
        ? body.courseId
        : undefined,
      tags,
      upvotes:
        typeof body.votes === "number"
          ? body.votes
          : typeof body.likes === "number"
          ? body.likes
          : 0,
    });

    return NextResponse.json(toDiscussion(post.toObject()), { status: 201 });
  } catch (error) {
    console.error("Failed to create discussion:", error);
    return NextResponse.json(
      { message: "Failed to create discussion." },
      { status: 500 }
    );
  }
}