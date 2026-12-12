const mongoose = require("mongoose");

const recentlyExploredSchema = new mongoose.Schema(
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

    visitedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

recentlyExploredSchema.index(
  { user: 1, temple: 1 },
  { unique: true }
);

recentlyExploredSchema.index({
  user: 1,
  visitedAt: -1,
});

const RecentlyExplored = mongoose.model(
  "RecentlyExplored",
  recentlyExploredSchema
);

module.exports = RecentlyExplored;
