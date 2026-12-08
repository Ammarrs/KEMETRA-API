
const mongoose = require("mongoose");

const hotspotSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
    },

    type: {
      type: String,
      enum: ["navigation", "information"],
      required: true,
    },

    // Used when the hotspot navigates to another scene
    targetScene: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Scene",
      default: null,
      required: function () {
        return this.type === "navigation";
      },
    },

    // Position of the hotspot inside the 3D environment
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      z: { type: Number, required: true },
    },
  },
  { _id: true }
);

const sceneSchema = new mongoose.Schema(
  {
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Temple",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
    },

    // Initial camera position when entering this scene
    camera: {
      position: {
        x: { type: Number, default: 0 },
        y: { type: Number, default: 1.6 },
        z: { type: Number, default: 0 },
      },

      rotation: {
        x: { type: Number, default: 0 },
        y: { type: Number, default: 0 },
        z: { type: Number, default: 0 },
      },

      fov: {
        type: Number,
        default: 75,
      },
    },

    hotspots: [hotspotSchema],

    order: {
      type: Number,
      default: 0,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const SCENE = mongoose.model("Scene", sceneSchema);

module.exports = SCENE
