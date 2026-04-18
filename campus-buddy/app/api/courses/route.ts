import { NextResponse } from "next/server";
import connectMongoDB from "../../../config/mongodb";
import Course from "../../../models/courseSchema";

const normalizeCode = (value: string) => value.toUpperCase().replace(/[-\s]+/g, " ").trim();

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code")?.trim();
  const search = url.searchParams.get("search")?.trim();
  const limitParam = Number(url.searchParams.get("limit") ?? "100");
  const limit = Number.isNaN(limitParam) ? 100 : Math.max(1, Math.min(limitParam, 5000));

  if (code) {
    const normalizedCode = normalizeCode(code);
    try {
      await connectMongoDB();
      const course = await Course.findOne({ code: normalizedCode }).lean();
      if (course) {
        return NextResponse.json({
          code: course.code,
          title: course.title,
          professor: course.professor,
          department: course.department,
          averageRating: course.averageRating,
        });
      }

      return NextResponse.json({ message: "Course not found." }, { status: 404 });
    } catch {
      return NextResponse.json({ message: "Failed to fetch course." }, { status: 500 });
    }
  }

  try {
    await connectMongoDB();
    const normalizedSearch = search ? normalizeCode(search) : "";
    const query = normalizedSearch
      ? {
          $or: [
            { code: { $regex: normalizedSearch, $options: "i" } },
            { title: { $regex: search, $options: "i" } },
            { department: { $regex: search, $options: "i" } },
            { professor: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const courses = await Course.find(query, "code title professor department averageRating")
      .sort({ code: 1 })
      .lean()
      .limit(limit);

    const results = courses.map((course) => ({
      code: course.code,
      title: course.title,
      professor: course.professor,
      department: course.department,
      averageRating: course.averageRating,
    }));

    return NextResponse.json(results);
  } catch {
    return NextResponse.json({ message: "Failed to fetch courses." }, { status: 500 });
  }
}
