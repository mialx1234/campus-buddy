import mongoose, { Schema, models } from "mongoose";

const postSchema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },

    author: { type: Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String, required: true, trim: true },

    course: { type: Schema.Types.ObjectId, ref: "Course" },
    courseCode: { type: String, required: true, trim: true },

    tags: { type: [{ type: String }], default: [] },

    upvotes: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },

    resources: [{ type: Schema.Types.ObjectId, ref: "Resource" }]
  },
  { timestamps: true }
);

export default models.Post || mongoose.model("Post", postSchema);