import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
import connectMongoDB from "@/config/mongodb";
import Comment from "@/models/commentSchema";
import Post from "@/models/postSchema";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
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

    const { id, commentId } = await context.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(commentId)
    ) {
      return NextResponse.json(
        { message: "Invalid discussion or comment id." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const updatedBody = body.body?.trim();

    if (!updatedBody) {
      return NextResponse.json(
        { message: "Comment body cannot be empty." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const existing = await Comment.findOne({ _id: commentId, postId: id });

    if (!existing) {
      return NextResponse.json(
        { message: "Comment not found." },
        { status: 404 }
      );
    }

    if (existing.author?.toString() !== sessionUser.id) {
      return NextResponse.json(
        { message: "Forbidden." },
        { status: 403 }
      );
    }

    existing.body = updatedBody;
    await existing.save();

    return NextResponse.json({
      id: String(existing._id),
      discussionId: String(existing.postId),
      author: existing.authorName,
      body: existing.body,
      timeDate: existing.createdAt,
      createdAt: existing.createdAt,
      updatedAt: existing.updatedAt,
    });
  } catch (error) {
    console.error("Failed to update comment:", error);
    return NextResponse.json(
      { message: "Failed to update comment." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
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

    const { id, commentId } = await context.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(commentId)
    ) {
      return NextResponse.json(
        { message: "Invalid discussion or comment id." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const existing = await Comment.findOne({ _id: commentId, postId: id });
    if (!existing) {
      return NextResponse.json(
        { message: "Comment not found." },
        { status: 404 }
      );
    }

    if (existing.author?.toString() !== sessionUser.id) {
      return NextResponse.json(
        { message: "Forbidden." },
        { status: 403 }
      );
    }

    await Comment.findOneAndDelete({ _id: commentId, postId: id });
    await Post.updateOne(
      { _id: id, commentsCount: { $gt: 0 } },
      { $inc: { commentsCount: -1 } }
    );

    return NextResponse.json({ message: "Comment deleted." });
  } catch (error) {
    console.error("Failed to delete comment:", error);
    return NextResponse.json(
      { message: "Failed to delete comment." },
      { status: 500 }
    );
  }
}