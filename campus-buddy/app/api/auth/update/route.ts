import { NextResponse } from "next/server";
import connectMongoDB from "@/config/mongodb";
import User from "@/models/userSchema";

export async function PUT(request: Request) {
  try {
    const { userId, username, email, bio, major, currentPassword, newPassword, followedCourses } = await request.json();

    if (!userId || !username || !email) {
      return NextResponse.json(
        { message: "User ID, username, and email are required." },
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

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
      _id: { $ne: userId },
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

      if (user.password !== currentPassword) {
        return NextResponse.json(
          { message: "Current password is incorrect." },
          { status: 401 }
        );
      }

      user.password = newPassword;
    }

    user.username = username;
    user.email = email;
    user.bio = bio ?? user.bio;
    user.major = major ?? user.major;
    if (Array.isArray(followedCourses)) {
      user.followedCourses = followedCourses;
    }

    await user.save();

    return NextResponse.json(
      {
        message: "Profile updated successfully.",
        user: {
          id: user._id,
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
