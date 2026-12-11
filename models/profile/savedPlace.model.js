const mongoose = require("mongoose");

const savedPlaceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Temple",
      required: true,
    },
  },
  { timestamps: true }
);

savedPlaceSchema.index(
  { user: 1, temple: 1 },
  { unique: true }
);

const SavedPlace = mongoose.model(
  "SavedPlace",
  savedPlaceSchema
);

module.exports = SavedPlace;