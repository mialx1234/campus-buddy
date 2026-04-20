import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectMongoDB from "@/config/mongodb";
import ProfessorReview from "@/models/professorReviewSchema";
import { getUserFromRequest } from "@/lib/auth";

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

export async function GET(request: Request) {
  try {
    await connectMongoDB();

    const url = new URL(request.url);
    const professorName = url.searchParams.get("professorName")?.trim();
    const courseCode = url.searchParams.get("courseCode")?.trim();
    const department = url.searchParams.get("department")?.trim();
    const tag = url.searchParams.get("tag")?.trim();
    const search = url.searchParams.get("search")?.trim();
    const limitParam = Number(url.searchParams.get("limit") ?? "50");
    const limit = Number.isNaN(limitParam)
      ? 50
      : Math.max(1, Math.min(limitParam, 100));

    const query: Record<string, unknown> = {};

    if (professorName) {
      query.professorName = {
        $regex: `^${escapeRegex(professorName)}$`,
        $options: "i",
      };
    }

    if (courseCode) {
      query.courseCode = normalizeCode(courseCode);
    }

    if (department) {
      query.department = {
        $regex: `^${escapeRegex(department)}$`,
        $options: "i",
      };
    }

    if (tag) {
      query.tags = tag;
    }

    if (search) {
      query.$or = [
        { reviewTitle: { $regex: search, $options: "i" } },
        { reviewText: { $regex: search, $options: "i" } },
        { authorName: { $regex: search, $options: "i" } },
      ];
    }

    const reviews = await ProfessorReview.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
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
    const authUser = getUserFromRequest(request);

    if (!authUser) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const professorName = body.professorName?.trim();
    const department = body.department?.trim();
    const courseCode = (body.courseCode ?? body.relatedCourse)?.trim();
    const reviewTitle = body.reviewTitle?.trim();
    const reviewText = body.reviewText?.trim();
    const rating = Number(body.rating);

    const tags = Array.isArray(body.tags)
      ? body.tags
          .filter((tag: unknown): tag is string => typeof tag === "string")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

    if (
      !professorName ||
      !department ||
      !courseCode ||
      !reviewTitle ||
      !reviewText ||
      Number.isNaN(rating)
    ) {
      return NextResponse.json(
        {
          message:
            "professorName, department, related course, reviewTitle, reviewText, and rating are required.",
        },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "rating must be between 1 and 5." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const review = await ProfessorReview.create({
      professorName,
      department,
      courseCode: normalizeCode(courseCode),
      course: mongoose.Types.ObjectId.isValid(body.courseId)
        ? body.courseId
        : undefined,
      reviewTitle,
      reviewText,
      authorName: authUser.username,
      author: mongoose.Types.ObjectId.isValid(authUser.id)
        ? authUser.id
        : undefined,
      rating,
      tags,
      likes: typeof body.likes === "number" ? body.likes : 0,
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