import { NextResponse } from "next/server";

import connectMongoDB from "@/config/mongodb";
import Course from "@/models/courseSchema";
import ProfessorReview from "@/models/professorReviewSchema";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type ProfessorSummary = {
  professorName: string;
  department?: string;
  averageRating: number;
  totalReviewCount: number;
  coursesTaught: string[];
};

const splitProfessorNames = (value?: string) => {
  if (!value?.trim()) return [];

  return value
    .split(/[,&/]|\band\b/gi)
    .map((name) => name.trim())
    .filter(Boolean);
};

const normalizeProfessorNames = (
  professor?: string,
  professors?: string[] | string
) => {
  const names = new Set<string>();

  for (const name of splitProfessorNames(professor)) {
    if (name) names.add(name);
  }

  if (Array.isArray(professors)) {
    for (const item of professors) {
      const trimmed = String(item ?? "").trim();
      if (trimmed) names.add(trimmed);
    }
  } else if (typeof professors === "string") {
    for (const name of splitProfessorNames(professors)) {
      if (name) names.add(name);
    }
  }

  return Array.from(names);
};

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

    const reviewSummaries = await ProfessorReview.aggregate([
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
          averageRating: 1,
          totalReviewCount: 1,
          coursesTaught: 1,
        },
      },
    ]);

    const professorMap = new Map<string, ProfessorSummary>();

    for (const summary of reviewSummaries as Array<{
      professorName: string;
      department?: string;
      averageRating?: number;
      totalReviewCount?: number;
      coursesTaught?: string[];
    }>) {
      const key = summary.professorName.toLowerCase();
      professorMap.set(key, {
        professorName: summary.professorName,
        department: summary.department,
        averageRating: Number(summary.averageRating ?? 0),
        totalReviewCount: Number(summary.totalReviewCount ?? 0),
        coursesTaught: Array.isArray(summary.coursesTaught) ? summary.coursesTaught : [],
      });
    }

    const courses = await Course.find(
      {},
      "code department professor professors averageRating"
    ).lean();

    const normalizedSearch = search?.toLowerCase() ?? "";
    const normalizedDepartment = department?.toLowerCase() ?? "";

    for (const course of courses as Array<{
      code?: string;
      department?: string;
      professor?: string;
      professors?: string[] | string;
      averageRating?: number;
    }>) {
      const courseCode = course.code?.trim();
      const departmentValue = course.department?.trim();
      const professorNames = normalizeProfessorNames(course.professor, course.professors);

      if (normalizedDepartment && departmentValue?.toLowerCase() !== normalizedDepartment) {
        continue;
      }

      for (const professorName of professorNames) {
        if (normalizedSearch && !professorName.toLowerCase().includes(normalizedSearch)) {
          continue;
        }

        const key = professorName.toLowerCase();
        const existing = professorMap.get(key);

        if (existing) {
          if (courseCode && !existing.coursesTaught.includes(courseCode)) {
            existing.coursesTaught.push(courseCode);
          }
          if (!existing.department && departmentValue) {
            existing.department = departmentValue;
          }
          continue;
        }

        professorMap.set(key, {
          professorName,
          department: departmentValue,
          averageRating: 0,
          totalReviewCount: 0,
          coursesTaught: courseCode ? [courseCode] : [],
        });
      }
    }

    const summaries = Array.from(professorMap.values())
      .map((summary) => ({
        ...summary,
        averageRating: Number(summary.averageRating.toFixed(2)),
        coursesTaught: [...summary.coursesTaught].sort((a, b) => a.localeCompare(b)),
      }))
      .sort(
        (a, b) =>
          b.averageRating - a.averageRating ||
          b.totalReviewCount - a.totalReviewCount ||
          a.professorName.localeCompare(b.professorName)
      );

    return NextResponse.json(summaries);
  } catch (error) {
    console.error("Failed to fetch professor summaries:", error);
    return NextResponse.json(
      { message: "Failed to fetch professor summaries." },
      { status: 500 }
    );
  }
}