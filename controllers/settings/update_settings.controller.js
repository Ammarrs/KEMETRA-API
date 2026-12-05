const SETTINGS = require("../../models/settings/settings.model.js");

const update_settings = async (req, res, next) => {
  try {
    const user_id = req.user_info.id;

    const allowed_fields = [
      "theme",
      "reduced_motion",
      "contrast",
      "textSize",
      "enabled",
      "volume",
      "track",
      "language",
      "quality",
      "remember_playback",
      "captions",
      "profile_visibility",
      "analytics",
      "personalization",
    ];

    const updates = {};

    allowed_fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        status: 400,
        message: "No valid fields provided",
        data: null
      });
    }

    const settings = await SETTINGS.findOneAndUpdate(
      { user: user_id },
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      status: 200,
      message: "Settings updated successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = update_settings
