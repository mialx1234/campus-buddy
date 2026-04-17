import { NextResponse } from "next/server";
import connectMongoDB from "../../../config/mongodb";
import Course from "../../../models/courseSchema";
import { popularCourses } from "../../mockData";

const normalizeCode = (value: string) => value.toUpperCase().replace(/[-\s]+/g, " ").trim();

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code")?.trim();
  const search = url.searchParams.get("search")?.trim();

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
        });
      }
    } catch {
      // fallback to mock data below
    }

    const fallback = popularCourses.find((course) => course.courseCode === normalizedCode);
    if (fallback) {
      return NextResponse.json({
        code: fallback.courseCode,
        title: fallback.courseName,
      });
    }

    return NextResponse.json({ message: "Course not found." }, { status: 404 });
  }

  try {
    await connectMongoDB();
    const query = search
      ? { code: { $regex: normalizeCode(search), $options: "i" } }
      : {};
    const courses = await Course.find(query, "code title").lean().limit(100);
    const results = courses.map((course) => ({ code: course.code, title: course.title }));
    if (results.length > 0) {
      return NextResponse.json(results);
    }
  } catch {
    // ignore and fallback to mock data
  }

  const fallback = popularCourses.map((course) => ({
    code: course.courseCode,
    title: course.courseName,
  }));
  return NextResponse.json(fallback);
}
