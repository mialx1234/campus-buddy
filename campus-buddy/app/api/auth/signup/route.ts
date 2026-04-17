import { NextResponse } from "next/server";
import connectMongoDB from "@/config/mongodb";
import User from "@/models/userSchema";

export async function POST(request: Request) {
  try {
    const { username, email, password } = await request.json();

    if (!username || !email || !password) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Username or email already already exists." },
        { status: 409 }
      );
    }

    const newUser = await User.create({
      username,
      email,
      password,
    });

    return NextResponse.json(
      {
        message: "User created successfully.",
        user: {
          id: newUser._id,
          username: newUser.username,
          email: newUser.email,
          bio: newUser.bio,
          major: newUser.major,
          followedCourses: newUser.followedCourses,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { message: "Something went wrong during signup." },
      { status: 500 }
    );
  }
}