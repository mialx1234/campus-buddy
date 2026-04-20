import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectMongoDB from "@/config/mongodb";
import User from "@/models/userSchema";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const sessionUser = session.user as {
      id?: string;
    };

    if (!sessionUser.id) {
      return NextResponse.json(
        { message: "User session is missing an id." },
        { status: 401 }
      );
    }

    await connectMongoDB();

    const user = await User.findById(sessionUser.id).select(
      "_id username email bio major followedCourses role createdAt"
    );

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: String(user._id),
        username: user.username,
        email: user.email,
        bio: user.bio,
        major: user.major,
        followedCourses: user.followedCourses ?? [],
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Failed to fetch current user:", error);
    return NextResponse.json(
      { message: "Failed to fetch current user." },
      { status: 500 }
    );
  }
}