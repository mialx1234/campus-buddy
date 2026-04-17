import { NextResponse } from "next/server";
import connectMongoDB from "../../../config/mongodb";
import Course from "../../../models/courseSchema";
import { popularCourses } from "../../mockData";

const normalizeCode = (value: string) =>
  value.toUpperCase().replace(/[-\s]+/g, " ").trim();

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
          description: course.description,
          department: course.department,
          rating: course.rating,
          discussions: course.discussions,
          professors: course.professors ?? [],
        });
      }
    } catch {
      // fallback to mock data below
    }

    const fallback = popularCourses.find(
      (course) => course.courseCode === normalizedCode
    );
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

    const courses = await Course.find(query).lean().limit(100);

    const results = courses.map((course) => ({
      code: course.code,
      title: course.title,
      description: course.description,
      department: course.department,
      rating: course.rating,
      discussions: course.discussions,
      professors: course.professors ?? [],
    }));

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

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const code = body.code?.trim();
    const title = body.title?.trim();
    const description = body.description?.trim() || "";
    const department = body.department?.trim() || "";
    const rating = typeof body.rating === "number" ? body.rating : 0;
    const discussions = typeof body.discussions === "number" ? body.discussions : 0;

    const professors = Array.isArray(body.professors)
      ? body.professors
          .filter((professor: unknown): professor is string => typeof professor === "string")
          .map((professor) => professor.trim())
          .filter(Boolean)
      : [];

    if (!code || !title) {
      return NextResponse.json(
        { message: "Course code and title are required." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const normalizedCode = normalizeCode(code);

    const existingCourse = await Course.findOne({ code: normalizedCode });
    if (existingCourse) {
      return NextResponse.json(
        { message: "Course already exists." },
        { status: 409 }
      );
    }

    const newCourse = await Course.create({
      code: normalizedCode,
      title,
      description,
      department,
      rating,
      discussions,
      professors,
    });

    return NextResponse.json(
      {
        code: newCourse.code,
        title: newCourse.title,
        description: newCourse.description,
        department: newCourse.department,
        rating: newCourse.rating,
        discussions: newCourse.discussions,
        professors: newCourse.professors ?? [],
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Failed to create course:", error);
    return NextResponse.json(
      {
        message: "Failed to create course.",
        error: error?.message || "Unknown server error",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();

    const code = body.code?.trim();
    if (!code) {
      return NextResponse.json(
        { message: "Course code is required." },
        { status: 400 }
      );
    }

    const normalizedCode = normalizeCode(code);

    const updates: Record<string, unknown> = {};

    if (typeof body.title === "string") {
      updates.title = body.title.trim();
    }

    if (typeof body.description === "string") {
      updates.description = body.description.trim();
    }

    if (typeof body.department === "string") {
      updates.department = body.department.trim();
    }

    if (typeof body.rating === "number") {
      updates.rating = body.rating;
    }

    if (typeof body.discussions === "number") {
      updates.discussions = body.discussions;
    }

    if (Array.isArray(body.professors)) {
      updates.professors = body.professors
        .filter((professor: unknown): professor is string => typeof professor === "string")
        .map((professor) => professor.trim())
        .filter(Boolean);
    }

    await connectMongoDB();

    const updatedCourse = await Course.findOneAndUpdate(
      { code: normalizedCode },
      updates,
      { new: true }
    ).lean();

    if (!updatedCourse) {
      return NextResponse.json(
        { message: "Course not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      code: updatedCourse.code,
      title: updatedCourse.title,
      description: updatedCourse.description,
      department: updatedCourse.department,
      rating: updatedCourse.rating,
      discussions: updatedCourse.discussions,
      professors: updatedCourse.professors ?? [],
    });
  } catch (error: any) {
    console.error("Failed to update course:", error);
    return NextResponse.json(
      {
        message: "Failed to update course.",
        error: error?.message || "Unknown server error",
      },
      { status: 500 }
    );
  }
}