import { NextResponse, NextRequest } from "next/server";
import MiniCourseSubject from "@/models/miniCourseSubjectSchema";
import connectMongoDB from "@/config/mongodb";

export async function GET(request: NextRequest) {
  try {
    await connectMongoDB();

    const search = request.nextUrl.searchParams.get("search")?.trim();

    const query = search
      ? {
          subject: { $regex: search, $options: "i" },
        }
      : {};

    const subjects = await MiniCourseSubject.find(query).sort({ createdAt: -1 });

    return NextResponse.json(subjects, { status: 200 });
  } catch (error) {
    console.error("Error fetching mini course subjects:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subject } = body;

    if (!subject || !subject.trim()) {
      return NextResponse.json(
        { error: "Subject name is required" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const existingSubject = await MiniCourseSubject.findOne({
      subject: { $regex: `^${subject.trim()}$`, $options: "i" },
    });

    if (existingSubject) {
      return NextResponse.json(
        { error: "This subject already exists" },
        { status: 409 }
      );
    }

    const newSubject = new MiniCourseSubject({
      subject: subject.trim(),
    });

    await newSubject.save();

    return NextResponse.json(newSubject, { status: 201 });
  } catch (error) {
    console.error("Error creating mini course subject:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}