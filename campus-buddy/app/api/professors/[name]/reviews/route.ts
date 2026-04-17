import { NextResponse } from "next/server";

import connectMongoDB from "@/config/mongodb";
import ProfessorReview from "@/models/professorReviewSchema";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  try {
    await connectMongoDB();

    const { name } = await context.params;
    const professorName = decodeURIComponent(name);

    const reviews = await ProfessorReview.find({
      professorName: { $regex: `^${escapeRegex(professorName)}$`, $options: "i" },
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(reviews.map(toProfessorReview));
  } catch (error) {
    console.error("Failed to fetch reviews for professor:", error);
    return NextResponse.json({ message: "Failed to fetch reviews for professor." }, { status: 500 });
  }
}
