import { NextResponse } from "next/server";
import connectMongoDB from "../../../config/mongodb";
import Course from "../../../models/courseSchema";
import Post from "../../../models/postSchema";

const normalizeCode = (value: string) =>
  value.toUpperCase().replace(/[-\s]+/g, " ").trim();

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code")?.trim();
  const search = url.searchParams.get("search")?.trim();
  const limitParam = Number(url.searchParams.get("limit") ?? "100");
  const limit = Number.isNaN(limitParam)
    ? 100
    : Math.max(1, Math.min(limitParam, 5000));

  if (code) {
    const normalizedCode = normalizeCode(code);

    try {
      await connectMongoDB();

      const course = await Course.findOne({ code: normalizedCode }).lean();

      if (!course) {
        return NextResponse.json(
          { message: "Course not found." },
          { status: 404 }
        );
      }

      const discussionCount = await Post.countDocuments({
        courseCode: normalizedCode,
      });

      return NextResponse.json({
        code: course.code,
        title: course.title,
        description: course.description ?? "",
        department: course.department ?? "",
        rating: course.rating ?? 0,
        discussions: discussionCount,
        professors: course.professors ?? [],
      });
    } catch (error) {
      console.error("Failed to fetch course:", error);
      return NextResponse.json(
        { message: "Failed to fetch course." },
        { status: 500 }
      );
    }
  }

  try {
    await connectMongoDB();

    const query = search
      ? {
          $or: [
            { code: { $regex: normalizeCode(search), $options: "i" } },
            { title: { $regex: search, $options: "i" } },
            { department: { $regex: search, $options: "i" } },
            { professors: { $elemMatch: { $regex: search, $options: "i" } } },
          ],
        }
      : {};

    const courses = await Course.find(query)
      .sort({ code: 1 })
      .lean()
      .limit(limit);

    const results = await Promise.all(
      courses.map(async (course) => {
        const discussionCount = await Post.countDocuments({
          courseCode: course.code,
        });

        return {
          code: course.code,
          title: course.title,
          description: course.description ?? "",
          department: course.department ?? "",
          rating: course.rating ?? 0,
          discussions: discussionCount,
          professors: course.professors ?? [],
        };
      })
    );

    return NextResponse.json(results);
  } catch (error) {
    console.error("Failed to fetch courses:", error);
    return NextResponse.json(
      { message: "Failed to fetch courses." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const code = body.code?.trim();
    const title = body.title?.trim();
    const description = body.description?.trim() || "";
    const department = body.department?.trim() || "";
    const rating = typeof body.rating === "number" ? body.rating : 0;

    const professors = Array.isArray(body.professors)
      ? body.professors
          .filter(
            (professor: unknown): professor is string =>
              typeof professor === "string"
          )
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
      professors,
    });

    return NextResponse.json(
      {
        code: newCourse.code,
        title: newCourse.title,
        description: newCourse.description ?? "",
        department: newCourse.department ?? "",
        rating: newCourse.rating ?? 0,
        discussions: 0,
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

    if (Array.isArray(body.professors)) {
      updates.professors = body.professors
        .filter(
          (professor: unknown): professor is string =>
            typeof professor === "string"
        )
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

    const discussionCount = await Post.countDocuments({
      courseCode: updatedCourse.code,
    });

    return NextResponse.json({
      code: updatedCourse.code,
      title: updatedCourse.title,
      description: updatedCourse.description ?? "",
      department: updatedCourse.department ?? "",
      rating: updatedCourse.rating ?? 0,
      discussions: discussionCount,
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