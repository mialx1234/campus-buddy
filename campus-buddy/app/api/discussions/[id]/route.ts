import { NextResponse } from "next/server";
import mongoose from "mongoose";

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

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid discussion id." }, { status: 400 });
    }

    await connectMongoDB();
    const post = await Post.findById(id).lean();

    if (!post) {
      return NextResponse.json({ message: "Discussion not found." }, { status: 404 });
    }

    return NextResponse.json(toDiscussion(post));
  } catch (error) {
    console.error("Failed to fetch discussion:", error);
    return NextResponse.json({ message: "Failed to fetch discussion." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid discussion id." }, { status: 400 });
    }

    const requester = request.headers.get("x-username")?.trim();
    if (!requester) {
      return NextResponse.json({ message: "Missing username." }, { status: 401 });
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) {
        return NextResponse.json({ message: "title cannot be empty." }, { status: 400 });
      }
      updates.title = title;
    }

    const incomingContent = body.content ?? body.description;
    if (typeof incomingContent === "string") {
      const content = incomingContent.trim();
      if (!content) {
        return NextResponse.json({ message: "content cannot be empty." }, { status: 400 });
      }
      updates.content = content;
    }

    if (Array.isArray(body.tags)) {
      updates.tags = body.tags
        .filter((tag: unknown): tag is string => typeof tag === "string")
        .map((tag) => tag.trim())
        .filter(Boolean);
    }

    if (typeof body.votes === "number") {
      updates.upvotes = body.votes;
    } else if (typeof body.likes === "number") {
      updates.upvotes = body.likes;
    }

    await connectMongoDB();

    const existingPost = await Post.findById(id).lean();
    if (!existingPost) {
      return NextResponse.json({ message: "Discussion not found." }, { status: 404 });
    }

    if (String(existingPost.authorName ?? "").trim() !== requester) {
      return NextResponse.json(
        { message: "You can only edit your own discussion." },
        { status: 403 }
      );
    }

    const updated = await Post.findByIdAndUpdate(id, updates, { new: true }).lean();

    if (!updated) {
      return NextResponse.json({ message: "Discussion not found." }, { status: 404 });
    }

    return NextResponse.json(toDiscussion(updated));
  } catch (error) {
    console.error("Failed to update discussion:", error);
    return NextResponse.json({ message: "Failed to update discussion." }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid discussion id." }, { status: 400 });
    }

    const requester = request.headers.get("x-username")?.trim();
    if (!requester) {
      return NextResponse.json({ message: "Missing username." }, { status: 401 });
    }

    await connectMongoDB();

    const existingPost = await Post.findById(id).lean();
    if (!existingPost) {
      return NextResponse.json({ message: "Discussion not found." }, { status: 404 });
    }

    if (String(existingPost.authorName ?? "").trim() !== requester) {
      return NextResponse.json(
        { message: "You can only delete your own discussion." },
        { status: 403 }
      );
    }

    await Post.findByIdAndDelete(id);
    await Comment.deleteMany({ postId: id });

    return NextResponse.json({ message: "Discussion deleted." });
  } catch (error) {
    console.error("Failed to delete discussion:", error);
    return NextResponse.json({ message: "Failed to delete discussion." }, { status: 500 });
  }
}