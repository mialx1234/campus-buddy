import mongoose, { Schema, models } from "mongoose";

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    bio: { type: String, default: "" },
    major: { type: String, default: "" },
    followedCourses: {
      type: [
        {
          code: { type: String, required: true },
          name: { type: String, required: true },
        },
      ],
      default: [],
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student"
    }
  },
  { timestamps: true }
);

export default models.User || mongoose.model("User", userSchema);