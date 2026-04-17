import { NextResponse } from "next/server";

import connectMongoDB from "@/config/mongodb";
import ProfessorReview from "@/models/professorReviewSchema";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(request: Request) {
  try {
    await connectMongoDB();

    const url = new URL(request.url);
    const department = url.searchParams.get("department")?.trim();
    const search = url.searchParams.get("search")?.trim();

    const match: Record<string, unknown> = {};

    if (department) {
      match.department = { $regex: `^${escapeRegex(department)}$`, $options: "i" };
    }

    if (search) {
      match.professorName = { $regex: escapeRegex(search), $options: "i" };
    }

    const summaries = await ProfessorReview.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$professorName",
          department: { $first: "$department" },
          averageRating: { $avg: "$rating" },
          totalReviewCount: { $sum: 1 },
          coursesTaught: { $addToSet: "$courseCode" },
        },
      },
      { $sort: { averageRating: -1, totalReviewCount: -1 } },
      {
        $project: {
          _id: 0,
          professorName: "$_id",
          department: 1,
          averageRating: { $round: ["$averageRating", 2] },
          totalReviewCount: 1,
          coursesTaught: 1,
        },
      },
    ]);

    return NextResponse.json(summaries);
  } catch (error) {
    console.error("Failed to fetch professor summaries:", error);
    return NextResponse.json({ message: "Failed to fetch professor summaries." }, { status: 500 });
  }
}
