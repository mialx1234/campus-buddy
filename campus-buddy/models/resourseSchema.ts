import mongoose, { Schema, models } from "mongoose";

const resourceSchema = new Schema(
  {
    title: { type: String, required: true },

    type: {
      type: String,
      enum: ["youtube", "pdf", "link", "github", "textbook"],
      required: true
    },

    url: { type: String, required: true },

    addedBy: { type: Schema.Types.ObjectId, ref: "User" },

    course: { type: Schema.Types.ObjectId, ref: "Course" },

    // optional textbook marketplace fields
    price: Number,
    condition: String
  },
  { timestamps: true }
);

export default models.Resource || mongoose.model("Resource", resourceSchema);