import mongoose, { Schema, models } from "mongoose";

const professorReviewSchema = new Schema(
  {
    professorName: { type: String, required: true, trim: true, index: true },
    department: { type: String, required: true, trim: true },

    course: { type: Schema.Types.ObjectId, ref: "Course" },
    courseCode: { type: String, required: true, trim: true },

    reviewTitle: { type: String, required: true, trim: true },
    reviewText: { type: String, required: true, trim: true },

    author: { type: Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String, required: true, trim: true },

    rating: { type: Number, required: true, min: 1, max: 5 },
    tags: { type: [{ type: String }], default: [] },
    likes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default models.ProfessorReview || mongoose.model("ProfessorReview", professorReviewSchema);
