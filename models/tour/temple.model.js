const mongoose = require("mongoose");

const templeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    location: {
      type: String,
      required: true,
    },

    period: {
      type: String,
    },

    thumbnail: {
      image_url: {
        type: String,
        default: null,
      },

      image_id: {
        type: String,
        default: null,
      },
    },

    // Main 3D model of the entire temple
    model: {
      url: {
        type: String,
        default: null,
      },

      format: {
        type: String,
        enum: ["glb", "gltf"],
        default: "glb",
      },

      status: {
        type: String,
        enum: ["pending", "ready"],
        default: "pending",
      },

      license: {
        type: String,
        default: null,
      },
    },

    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const TEMPLE = mongoose.model("Temple", templeSchema);

module.exports = TEMPLE;
