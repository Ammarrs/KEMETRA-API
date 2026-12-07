const mongoose = require("mongoose");
const { Schema } = mongoose;

const storySchema = new Schema(
  {
    story_title: {
      type: [String, "story title must be string"],
      required: [true, "story title is required"],
      minLength: 3,
      maxLength: 50,
      trim: true,
    },
    story_era: {
      type: String,
      required: true,
      enum: ["Pharaonic", "Coptic", "Islamic"],
    },
    story_status: {
      type: String,
      required: true,
      enum: ["Published", "Draft", "Archived"],
    },
    story_related_place: {
      type: String,
      required: true,
    },
    story_language: {
      type: String,
      enum: ["English", "Arabic"],
    },
    story_summary: {
      type: String,
      minLength: 20,
      maxLength: 700,
    },
    story_cover: {
      image_url: {
        type: String,
        required: true,
      },
      image_id: {
        type: String,
        required: true,
      }
    },
    story_content: {
      type: String,
      required: true,
      minLength: 200,
    },
  },
  { timestamps: true },
);

storySchema.index({ story_title: 1, story_related_place: 1 });

const STORY = mongoose.model("stories", storySchema);

module.exports = STORY;
