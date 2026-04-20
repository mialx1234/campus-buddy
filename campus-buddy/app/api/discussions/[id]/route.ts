import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
import connectMongoDB from "@/config/mongodb";
import Comment from "@/models/commentSchema";
import Post from "@/models/postSchema";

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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid discussion id." },
        { status: 400 }
      );
    }

    await connectMongoDB();
    const post = await Post.findById(id).lean();

    if (!post) {
      return NextResponse.json(
        { message: "Discussion not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(toDiscussion(post));
  } catch (error) {
    console.error("Failed to fetch discussion:", error);
    return NextResponse.json(
      { message: "Failed to fetch discussion." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const sessionUser = session.user as { id?: string };

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid discussion id." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) {
        return NextResponse.json(
          { message: "title cannot be empty." },
          { status: 400 }
        );
      }
      updates.title = title;
    }

    const incomingContent = body.content ?? body.description;
    if (typeof incomingContent === "string") {
      const content = incomingContent.trim();
      if (!content) {
        return NextResponse.json(
          { message: "content cannot be empty." },
          { status: 400 }
        );
      }
      updates.content = content;
    }

    if (Array.isArray(body.tags)) {
      updates.tags = sanitizeTags(body.tags);
    }

    if (typeof body.votes === "number") {
      updates.upvotes = body.votes;
    } else if (typeof body.likes === "number") {
      updates.upvotes = body.likes;
    }

    await connectMongoDB();

    const existing = await Post.findById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "Discussion not found." },
        { status: 404 }
      );
    }

    if (existing.author?.toString() !== sessionUser.id) {
      return NextResponse.json(
        { message: "Forbidden." },
        { status: 403 }
      );
    }

    const updated = await Post.findByIdAndUpdate(id, updates, {
      new: true,
    }).lean();

    return NextResponse.json(toDiscussion(updated));
  } catch (error) {
    console.error("Failed to update discussion:", error);
    return NextResponse.json(
      { message: "Failed to update discussion." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const sessionUser = session.user as { id?: string };

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid discussion id." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const existing = await Post.findById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "Discussion not found." },
        { status: 404 }
      );
    }

    if (existing.author?.toString() !== sessionUser.id) {
      return NextResponse.json(
        { message: "Forbidden." },
        { status: 403 }
      );
    }

    await Post.findByIdAndDelete(id);
    await Comment.deleteMany({ postId: id });

    return NextResponse.json({ message: "Discussion deleted." });
  } catch (error) {
    console.error("Failed to delete discussion:", error);
    return NextResponse.json(
      { message: "Failed to delete discussion." },
      { status: 500 }
    );
  }
}