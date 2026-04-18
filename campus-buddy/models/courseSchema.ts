import mongoose, { Schema, models } from "mongoose";

const courseSchema = new Schema(
  {
    code: { type: String, required: true, unique: true }, // CSCI 1301
    title: { type: String, required: true },
    professor: { type: String, default: "" },
    department: { type: String, default: "" },

    averageRating: { type: Number, default: 0 },

    createdBy: { type: Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

export default models.Course || mongoose.model("Course", courseSchema);
