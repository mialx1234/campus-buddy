import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import connectMongoDB from "@/config/mongodb";
import User from "@/models/userSchema";

export async function PUT(request: Request) {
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
      email?: string;
      name?: string;
    };

    if (!sessionUser.id) {
      return NextResponse.json(
        { message: "User session is missing an id." },
        { status: 401 }
      );
    }

    const {
      username,
      email,
      bio,
      major,
      currentPassword,
      newPassword,
      followedCourses,
    } = await request.json();

    if (!username || !email) {
      return NextResponse.json(
        { message: "Username and email are required." },
        { status: 400 }
      );
    }

    const coursePattern = /^[A-Z]{2,4}\s?\d{3,4}$/;
    if (followedCourses && Array.isArray(followedCourses)) {
      for (const course of followedCourses) {
        if (
          !course ||
          typeof course.code !== "string" ||
          typeof course.name !== "string" ||
          !coursePattern.test(course.code.trim().toUpperCase()) ||
          course.name.trim().length < 5
        ) {
          return NextResponse.json(
            { message: "Invalid followed course supplied." },
            { status: 400 }
          );
        }
      }
    }

    await connectMongoDB();

    const user = await User.findById(sessionUser.id);
    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
      _id: { $ne: sessionUser.id },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Username or email already in use." },
        { status: 409 }
      );
    }

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { message: "Current password is required to change your password." },
          { status: 400 }
        );
      }

      const passwordMatches = await bcrypt.compare(currentPassword, user.password);

      if (!passwordMatches) {
        return NextResponse.json(
          { message: "Current password is incorrect." },
          { status: 401 }
        );
      }

      user.password = await bcrypt.hash(newPassword, 10);
    }

    user.username = normalizedUsername;
    user.email = normalizedEmail;
    user.bio = bio ?? user.bio;
    user.major = major ?? user.major;

    if (Array.isArray(followedCourses)) {
      user.followedCourses = followedCourses.map((course) => ({
        code: course.code.trim().toUpperCase().replace(/[-\s]+/g, " ").trim(),
        name: course.name.trim(),
      }));
    }

    await user.save();

    return NextResponse.json(
      {
        message: "Profile updated successfully.",
        user: {
          id: String(user._id),
          username: user.username,
          email: user.email,
          bio: user.bio,
          major: user.major,
          followedCourses: user.followedCourses,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating the profile." },
      { status: 500 }
    );
  }
}