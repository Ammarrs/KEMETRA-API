const mongoose = require("mongoose");

const savedStorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    story: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "stories",
      required: true,
    },
  },
  { timestamps: true }
);

savedStorySchema.index(
  { user: 1, story: 1 },
  { unique: true }
);

const SavedStory = mongoose.model(
  "SavedStory",
  savedStorySchema
);

module.exports = SavedStory;