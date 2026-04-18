import { NextResponse } from "next/server";
import connectMongoDB from "../../../config/mongodb";
import Course from "../../../models/courseSchema";

const normalizeCode = (value: string) =>
  value.toUpperCase().replace(/[-\s]+/g, " ").trim();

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
          description: course.description,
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

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const code = body.code?.trim();
    const title = body.title?.trim();
    const description = body.description?.trim() || "";
    const department = body.department?.trim() || "";
    const professor = body.professor?.trim() || "";
    const averageRating = typeof body.averageRating === "number" ? body.averageRating : 0;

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
      professor,
      averageRating,
    });

    return NextResponse.json(
      {
        code: newCourse.code,
        title: newCourse.title,
        department: newCourse.department,
        professor: newCourse.professor,
        averageRating: newCourse.averageRating,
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

    if (typeof body.professor === "string") {
      updates.professor = body.professor.trim();
    }

    if (typeof body.averageRating === "number") {
      updates.averageRating = body.averageRating;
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
      department: updatedCourse.department,
      professor: updatedCourse.professor,
      averageRating: updatedCourse.averageRating,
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
