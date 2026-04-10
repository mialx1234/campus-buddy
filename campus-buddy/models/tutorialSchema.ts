import mongoose, { Schema, models } from "mongoose";

const tutorialSchema = new Schema(
  {
    title: { type: String, required: true },
    description: String,

    author: { type: Schema.Types.ObjectId, ref: "User", required: true },

    content: [
      {
        title: String,
        body: String,
        resourceLinks: [String]
      }
    ],

    tags: [String],

    rating: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default models.Tutorial || mongoose.model("Tutorial", tutorialSchema);