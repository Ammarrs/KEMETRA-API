
const SETTINGS = require("../../models/settings/settings.model.js");

const get_settings = async (req, res, next) => {
  try {
    const user_id = req.user_info.id;

    let settings = await SETTINGS.findOne({ user: user_id });

    if (!settings) {
      settings = await SETTINGS.create({
        user: user_id,
      });
    }

    res.status(200).json({
      status: 200,
      message: "Settings fetched successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};


module.exports = get_settings

