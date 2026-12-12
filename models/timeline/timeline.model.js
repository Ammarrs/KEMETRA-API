const mongoose = require("mongoose");

const timelineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    period: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    landscape: { type: String, default: "" },
    focus: { type: String, default: "" },
    closer: { type: String, default: "" },
    thumbnail: {
      image_url: {
        type: String,
        default: "",
      },

      image_id: {
        type: String,
        default: "",
      },
    },
    imageDescription: { type: String, default: "" },
    relatedPlace: { type: String, default: "" },
    relatedStory: { type: String, default: "" },
    sourceNote: { type: String, default: "" },
    certainty: {
      type: String,
      enum: ["Approximate", "Verified", "Uncertain"],
      default: "Approximate",
    },
    status: {
      type: String,
      enum: ["Draft", "Published", "Archived"],
      default: "Draft",
    },
    order: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true },
);

timelineSchema.index({ status: 1, order: 1 });
module.exports = mongoose.model("Timeline", timelineSchema);
