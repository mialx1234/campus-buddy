import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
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

const sanitizeTags = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return (value as unknown[])
    .filter((tag: unknown): tag is string => typeof tag === "string")
    .map((tag: string) => tag.trim())
    .filter(Boolean);
};

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const sessionUser = session.user as { id?: string };

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid review id." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.reviewTitle === "string") {
      const reviewTitle = body.reviewTitle.trim();
      if (!reviewTitle) {
        return NextResponse.json(
          { message: "Review title cannot be empty." },
          { status: 400 }
        );
      }
      updates.reviewTitle = reviewTitle;
    }

    if (typeof body.reviewText === "string") {
      const reviewText = body.reviewText.trim();
      if (!reviewText) {
        return NextResponse.json(
          { message: "Review text cannot be empty." },
          { status: 400 }
        );
      }
      updates.reviewText = reviewText;
    }

    if (typeof body.rating === "number") {
      if (body.rating < 1 || body.rating > 5) {
        return NextResponse.json(
          { message: "Rating must be between 1 and 5." },
          { status: 400 }
        );
      }
      updates.rating = body.rating;
    }

    if (Array.isArray(body.tags)) {
      updates.tags = sanitizeTags(body.tags);
    }

    await connectMongoDB();

    const existing = await ProfessorReview.findById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "Review not found." },
        { status: 404 }
      );
    }

    if (existing.author?.toString() !== sessionUser.id) {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    const updated = await ProfessorReview.findByIdAndUpdate(id, updates, {
      new: true,
    }).lean();

    return NextResponse.json(toProfessorReview(updated));
  } catch (error) {
    console.error("Failed to update professor review:", error);
    return NextResponse.json(
      { message: "Failed to update professor review." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const sessionUser = session.user as { id?: string };

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid review id." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const existing = await ProfessorReview.findById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "Review not found." },
        { status: 404 }
      );
    }

    if (existing.author?.toString() !== sessionUser.id) {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    await ProfessorReview.findByIdAndDelete(id);

    return NextResponse.json({ message: "Review deleted." });
  } catch (error) {
    console.error("Failed to delete professor review:", error);
    return NextResponse.json(
      { message: "Failed to delete professor review." },
      { status: 500 }
    );
  }
}