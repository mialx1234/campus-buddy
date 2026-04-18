import mongoose, { Schema, models } from "mongoose";

const miniCourseSubjectSchema = new Schema(
  {
    subject: { type: String, required: true, unique: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default models.MiniCourseSubject || mongoose.model("MiniCourseSubject", miniCourseSubjectSchema);
