import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectMongoDB from "@/config/mongodb";
import Comment from "@/models/commentSchema";
import Post from "@/models/postSchema";
import { getUserFromRequest } from "@/lib/auth";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const authUser = getUserFromRequest(request);

    if (!authUser) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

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

    if (existing.author?.toString() !== authUser.id) {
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