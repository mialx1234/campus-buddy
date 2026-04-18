import mongoose, { Schema, models } from "mongoose";

const courseSchema = new Schema(
  {
    code: { type: String, required: true }, // CSCI 1301
    title: { type: String, required: true },
    professor: String,
    department: String,

    averageRating: { type: Number, default: 0 },

    createdBy: { type: Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

export default models.Course || mongoose.model("Course", courseSchema);
