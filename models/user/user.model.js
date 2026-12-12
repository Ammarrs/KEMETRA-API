const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    heritageStoriesUpdates: {
      type: Boolean,
      default: false,
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    profileImage: {
      image_url: {
        type: String,
        default: "",
      },
      image_id: {
        type: String,
        default: "",
      },
    },
  },
  { timestamps: true }
);

const USER = mongoose.model("USER", userSchema);

module.exports = USER;