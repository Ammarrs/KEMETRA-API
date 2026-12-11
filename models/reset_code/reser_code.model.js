const mongoose = require("mongoose");

const reset_code_schema = new mongoose.Schema(
  {
    user: {
      // type: mongoose.Schema.Types.ObjectId,
      // ref: "users",
      type: String,
      required: true,
      unique: true,
    },

    code: {
      type: String,
      required: true,
    },

    attempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

reset_code_schema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 600 }
);

module.exports = mongoose.model("ResetCode", reset_code_schema);