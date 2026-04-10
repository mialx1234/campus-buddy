import mongoose, { Schema, models } from "mongoose";

const postSchema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },

    author: { type: Schema.Types.ObjectId, ref: "User", required: true },

    course: { type: Schema.Types.ObjectId, ref: "Course" },

    tags: [{ type: String }],

    upvotes: { type: Number, default: 0 },

    resources: [{ type: Schema.Types.ObjectId, ref: "Resource" }]
  },
  { timestamps: true }
);

export default models.Post || mongoose.model("Post", postSchema);