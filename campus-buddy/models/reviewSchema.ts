import mongoose, { Schema, models } from "mongoose";

const reviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },

    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },

    rating: { type: Number, required: true, min: 1, max: 5 },

    comment: String
  },
  { timestamps: true }
);

export default models.Review || mongoose.model("Review", reviewSchema);