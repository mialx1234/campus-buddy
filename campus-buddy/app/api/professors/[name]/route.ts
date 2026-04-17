import { NextResponse } from "next/server";

import connectMongoDB from "@/config/mongodb";
import ProfessorReview from "@/models/professorReviewSchema";
import Course from "@/models/courseSchema";

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> }
) {
  try {
    await connectMongoDB();

    const { name } = await context.params;
    const professorName = decodeURIComponent(name);

    const summary = await ProfessorReview.aggregate([
      {
        $match: {
          professorName: {
            $regex: `^${escapeRegex(professorName)}$`,
            $options: "i",
          },
        },
      },
      {
        $group: {
          _id: "$professorName",
          department: { $first: "$department" },
          averageRating: { $avg: "$rating" },
          totalReviewCount: { $sum: 1 },
          coursesTaught: { $addToSet: "$courseCode" },
        },
      },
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

    if (summary.length > 0) {
      return NextResponse.json(summary[0]);
    }

    const matchingCourses = await Course.find({
      professors: {
        $elemMatch: {
          $regex: `^${escapeRegex(professorName)}$`,
          $options: "i",
        },
      },
    }).lean();

    if (matchingCourses.length === 0) {
      return NextResponse.json(
        { message: "Professor not found." },
        { status: 404 }
      );
    }

    const coursesTaught = matchingCourses.map((course) => course.code);
    const department =
      matchingCourses.find((course) => course.department)?.department || "CSCI";

    return NextResponse.json({
      professorName,
      department,
      averageRating: 0,
      totalReviewCount: 0,
      coursesTaught,
    });
  } catch (error) {
    console.error("Failed to fetch professor profile:", error);
    return NextResponse.json(
      { message: "Failed to fetch professor profile." },
      { status: 500 }
    );
  }
}