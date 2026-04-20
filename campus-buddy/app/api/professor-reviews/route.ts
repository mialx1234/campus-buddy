import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
import connectMongoDB from "@/config/mongodb";
import ProfessorReview from "@/models/professorReviewSchema";

const normalizeCode = (value: string) =>
  value.toUpperCase().replace(/[-\s]+/g, " ").trim();

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

export async function GET(request: Request) {
  try {
    await connectMongoDB();

    const url = new URL(request.url);
    const professorName = url.searchParams.get("professorName")?.trim();
    const search = url.searchParams.get("search")?.trim();

    const query: Record<string, unknown> = {};

    if (professorName) {
      query.professorName = {
        $regex: `^${escapeRegex(professorName)}$`,
        $options: "i",
      };
    }

    if (search) {
      query.$or = [
        { reviewTitle: { $regex: search, $options: "i" } },
        { reviewText: { $regex: search, $options: "i" } },
      ];
    }

    const reviews = await ProfessorReview.find(query)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(reviews.map(toProfessorReview));
  } catch (error) {
    console.error("Failed to fetch professor reviews:", error);
    return NextResponse.json(
      { message: "Failed to fetch professor reviews." },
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
    };

    const body = await request.json();

    const professorName = body.professorName?.trim();
    const department = body.department?.trim();
    const courseCode = (body.courseCode ?? body.relatedCourse)?.trim();
    const reviewTitle = body.reviewTitle?.trim();
    const reviewText = body.reviewText?.trim();
    const rating = Number(body.rating);

    const tags = sanitizeTags(body.tags);

    if (
      !professorName ||
      !department ||
      !courseCode ||
      !reviewTitle ||
      !reviewText ||
      Number.isNaN(rating)
    ) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "Rating must be between 1 and 5." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const authorId =
      typeof sessionUser.id === "string" &&
      mongoose.Types.ObjectId.isValid(sessionUser.id)
        ? sessionUser.id
        : undefined;

    const review = await ProfessorReview.create({
      professorName,
      department,
      courseCode: normalizeCode(courseCode),
      reviewTitle,
      reviewText,
      authorName: sessionUser.name ?? "Unknown User",
      author: authorId,
      rating,
      tags,
      likes: 0,
    });

    return NextResponse.json(toProfessorReview(review.toObject()), {
      status: 201,
    });
  } catch (error) {
    console.error("Failed to create professor review:", error);
    return NextResponse.json(
      { message: "Failed to create professor review." },
      { status: 500 }
    );
  }
}