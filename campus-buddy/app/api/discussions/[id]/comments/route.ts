import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
import connectMongoDB from "@/config/mongodb";
import Comment from "@/models/commentSchema";
import Post from "@/models/postSchema";

type CommentDocument = {
  _id: string;
  postId: string;
  authorName: string;
  body: string;
  createdAt?: string;
  updatedAt?: string;
};

const toComment = (comment: CommentDocument) => ({
  id: String(comment._id),
  discussionId: String(comment.postId),
  author: comment.authorName,
  body: comment.body,
  timeDate: comment.createdAt,
  createdAt: comment.createdAt,
  updatedAt: comment.updatedAt,
});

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
    const comments = await Comment.find({ postId: id })
      .sort({ createdAt: 1 })
      .lean();

    return NextResponse.json(comments.map(toComment));
  } catch (error) {
    console.error("Failed to fetch comments:", error);
    return NextResponse.json(
      { message: "Failed to fetch comments." },
      { status: 500 }
    );
  }
}

export async function POST(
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

    const sessionUser = session.user as {
      id?: string;
      name?: string;
    };

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid discussion id." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const commentBody = body.body?.trim();

    if (!commentBody) {
      return NextResponse.json(
        { message: "body is required to create a comment." },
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

    const authorId =
      typeof sessionUser.id === "string" &&
      mongoose.Types.ObjectId.isValid(sessionUser.id)
        ? sessionUser.id
        : undefined;

    const comment = await Comment.create({
      postId: id,
      authorName: sessionUser.name ?? "Unknown User",
      author: authorId,
      body: commentBody,
    });

    await Post.findByIdAndUpdate(id, { $inc: { commentsCount: 1 } });

    return NextResponse.json(toComment(comment.toObject()), { status: 201 });
  } catch (error) {
    console.error("Failed to create comment:", error);
    return NextResponse.json(
      { message: "Failed to create comment." },
      { status: 500 }
    );
  }
}