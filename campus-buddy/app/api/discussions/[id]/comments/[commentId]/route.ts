import { NextResponse } from "next/server";
import mongoose from "mongoose";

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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const { id, commentId } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return NextResponse.json({ message: "Invalid discussion or comment id." }, { status: 400 });
    }

    const requester = request.headers.get("x-username")?.trim();
    if (!requester) {
      return NextResponse.json({ message: "Missing username." }, { status: 401 });
    }

    const body = await request.json();
    const nextBody = String(body.body ?? "").trim();

    if (!nextBody) {
      return NextResponse.json({ message: "Comment body cannot be empty." }, { status: 400 });
    }

    await connectMongoDB();

    const existing = await Comment.findOne({ _id: commentId, postId: id }).lean();
    if (!existing) {
      return NextResponse.json({ message: "Comment not found." }, { status: 404 });
    }

    if (String(existing.authorName ?? "").trim() !== requester) {
      return NextResponse.json(
        { message: "You can only edit your own comment." },
        { status: 403 }
      );
    }

    const updated = await Comment.findOneAndUpdate(
      { _id: commentId, postId: id },
      { body: nextBody },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ message: "Comment not found." }, { status: 404 });
    }

    return NextResponse.json(toComment(updated));
  } catch (error) {
    console.error("Failed to update comment:", error);
    return NextResponse.json({ message: "Failed to update comment." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const { id, commentId } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return NextResponse.json({ message: "Invalid discussion or comment id." }, { status: 400 });
    }

    const requester = request.headers.get("x-username")?.trim();
    if (!requester) {
      return NextResponse.json({ message: "Missing username." }, { status: 401 });
    }

    await connectMongoDB();

    const existing = await Comment.findOne({ _id: commentId, postId: id }).lean();
    if (!existing) {
      return NextResponse.json({ message: "Comment not found." }, { status: 404 });
    }

    if (String(existing.authorName ?? "").trim() !== requester) {
      return NextResponse.json(
        { message: "You can only delete your own comment." },
        { status: 403 }
      );
    }

    await Comment.findOneAndDelete({ _id: commentId, postId: id }).lean();
    await Post.updateOne({ _id: id, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } });

    return NextResponse.json({ message: "Comment deleted." });
  } catch (error) {
    console.error("Failed to delete comment:", error);
    return NextResponse.json({ message: "Failed to delete comment." }, { status: 500 });
  }
}