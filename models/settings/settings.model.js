
const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
      unique: true,
    },

    // Appearance & Accessibility
    theme: {
      type: String,
      enum: ["Light", "Dark", "System"],
      default: "System",
    },

    reduced_motion: {
      type: Boolean,
      default: false,
    },

    contrast: {
      type: Boolean,
      default: false,
    },

    textSize: {
      type: Number,
      default: 1,
      enum: [0.9, 1, 1.1, 1.2]
    },

    // Ambient Sound
    enabled: {
      type: Boolean,
      default: true,
    },

    volume: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },

    track: {
      type: String,
      default: "Ancient Egypt",
      enum: ["Nile at Night", "Ancient Egypt", "Desert Winds"]
    },

    // Playback
    language: {
      type: String,
      default: "English",
      enum: ["العربية", "English"]
    },

    quality: {
      type: String,
      enum: ["low", "normal", "high"],
      default: "normal",
    },

    remember_playback: {
      type: Boolean,
      default: false,
    },

    captions: {
      type: Boolean,
      default: true,
    },

    // Privacy
    profile_visibility: {
      type: String,
      enum: ["private", "public"],
      default: "private",
    },

    analytics: {
      type: Boolean,
      default: false,
    },

    personalization: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const SETTINGS = mongoose.model("SETTINGS", settingsSchema);

module.exports = SETTINGS;
