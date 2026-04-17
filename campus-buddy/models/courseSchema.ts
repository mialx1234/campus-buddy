import mongoose, { Schema, models } from "mongoose";

const courseSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    department: { type: String, default: "" },

    rating: { type: Number, default: 0 },
    discussions: { type: Number, default: 0 },

    professors: [{ type: String }],

    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default models.Course || mongoose.model("Course", courseSchema);