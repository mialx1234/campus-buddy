import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectMongoDB from "@/config/mongodb";
import ProfessorReview from "@/models/professorReviewSchema";

type ProfessorReviewDocument = {
  _id: string;
  professorName: string;
  department: string;
  courseCode: string;
  reviewTitle: string;
  reviewText: string;
  authorName: string;
  rating: number;
  tags?: string[];
  likes?: number;
  createdAt?: string;
  updatedAt?: string;
};

const normalizeCode = (value: string) => value.toUpperCase().replace(/[-\s]+/g, " ").trim();

const toProfessorReview = (review: ProfessorReviewDocument) => ({
  id: String(review._id),
  professorName: review.professorName,
  department: review.department,
  relatedCourse: review.courseCode,
  reviewTitle: review.reviewTitle,
  reviewText: review.reviewText,
  author: review.authorName,
  rating: review.rating,
  tags: review.tags ?? [],
  likes: review.likes ?? 0,
  timeDate: review.createdAt,
  createdAt: review.createdAt,
  updatedAt: review.updatedAt,
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid review id." }, { status: 400 });
    }

    await connectMongoDB();
    const review = await ProfessorReview.findById(id).lean();

    if (!review) {
      return NextResponse.json({ message: "Review not found." }, { status: 404 });
    }

    return NextResponse.json(toProfessorReview(review));
  } catch (error) {
    console.error("Failed to fetch professor review:", error);
    return NextResponse.json({ message: "Failed to fetch professor review." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid review id." }, { status: 400 });
    }

    const requester = request.headers.get("x-username")?.trim();
    if (!requester) {
      return NextResponse.json({ message: "Missing username." }, { status: 401 });
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.reviewTitle === "string") {
      const reviewTitle = body.reviewTitle.trim();
      if (!reviewTitle) {
        return NextResponse.json({ message: "Review title cannot be empty." }, { status: 400 });
      }
      updates.reviewTitle = reviewTitle;
    }

    if (typeof body.reviewText === "string") {
      const reviewText = body.reviewText.trim();
      if (!reviewText) {
        return NextResponse.json({ message: "Review text cannot be empty." }, { status: 400 });
      }
      updates.reviewText = reviewText;
    }

    if (typeof body.courseCode === "string" && body.courseCode.trim()) {
      updates.courseCode = normalizeCode(body.courseCode.trim());
    }

    if (typeof body.rating === "number") {
      if (body.rating < 1 || body.rating > 5) {
        return NextResponse.json({ message: "Rating must be between 1 and 5." }, { status: 400 });
      }
      updates.rating = body.rating;
    }

    if (Array.isArray(body.tags)) {
      updates.tags = body.tags
        .filter((tag: unknown): tag is string => typeof tag === "string")
        .map((tag) => tag.trim())
        .filter(Boolean);
    }

    await connectMongoDB();

    const existing = await ProfessorReview.findById(id).lean();
    if (!existing) {
      return NextResponse.json({ message: "Review not found." }, { status: 404 });
    }

    if (String(existing.authorName ?? "").trim() !== requester) {
      return NextResponse.json(
        { message: "You can only edit your own review." },
        { status: 403 }
      );
    }

    const updated = await ProfessorReview.findByIdAndUpdate(id, updates, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ message: "Review not found." }, { status: 404 });
    }

    return NextResponse.json(toProfessorReview(updated));
  } catch (error) {
    console.error("Failed to update professor review:", error);
    return NextResponse.json({ message: "Failed to update professor review." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid review id." }, { status: 400 });
    }

    const requester = request.headers.get("x-username")?.trim();
    if (!requester) {
      return NextResponse.json({ message: "Missing username." }, { status: 401 });
    }

    await connectMongoDB();

    const existing = await ProfessorReview.findById(id).lean();
    if (!existing) {
      return NextResponse.json({ message: "Review not found." }, { status: 404 });
    }

    if (String(existing.authorName ?? "").trim() !== requester) {
      return NextResponse.json(
        { message: "You can only delete your own review." },
        { status: 403 }
      );
    }

    await ProfessorReview.findByIdAndDelete(id);

    return NextResponse.json({ message: "Review deleted." });
  } catch (error) {
    console.error("Failed to delete professor review:", error);
    return NextResponse.json({ message: "Failed to delete professor review." }, { status: 500 });
  }
}