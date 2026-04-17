import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectMongoDB from "@/config/mongodb";
import Comment from "@/models/commentSchema";
import Post from "@/models/postSchema";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const { id, commentId } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return NextResponse.json({ message: "Invalid discussion or comment id." }, { status: 400 });
    }

    await connectMongoDB();

    const deleted = await Comment.findOneAndDelete({ _id: commentId, postId: id }).lean();
    if (!deleted) {
      return NextResponse.json({ message: "Comment not found." }, { status: 404 });
    }

    await Post.updateOne({ _id: id, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } });

    return NextResponse.json({ message: "Comment deleted." });
  } catch (error) {
    console.error("Failed to delete comment:", error);
    return NextResponse.json({ message: "Failed to delete comment." }, { status: 500 });
  }
}
