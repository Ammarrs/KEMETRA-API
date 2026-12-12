const USER = require("../../models/user/user.model.js");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const update_me = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const updates = {};

    if (name) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({
          status: 400,
          message: "Name must be at least 2 characters",
          data: null,
        });
      }
      updates.name = name.trim();
    }

    if (email) {
      if (typeof email !== "string" || !EMAIL_REGEX.test(email)) {
        return res.status(400).json({
          status: 400,
          message: "Please enter a valid email address",
          data: null,
        });
      }
      updates.email = email;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        status: 400,
        message: "Nothing to update",
        data: null,
      });
    }

    if (updates.email) {
      const exists = await USER.findOne({
        email: updates.email,
        _id: { $ne: req.user_info.id },
      });

      if (exists) {
        return res.status(409).json({
          status: 409,
          message: "This email is already in use",
          data: null,
        });
      }
    }
    // const user = {
    //   name: "JovanRaafat",
    //   email: "jovanyraafat5@gmail.com",
    //   _id: 5,
    //   role: "user",
    //   password: "12345678"
    // }
    const user = await USER.findByIdAndUpdate(
      req.user_info.id,
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true
      }
    ).select("name email role");

    if (!user) {
      return res.status(404).json({ status: 404, message: "User not found", data: null });
    }

    return res.status(200).json({
      status: 200,
      message: "Profile updated successfully",
      data: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e) {

    next(e);
  }
};

module.exports = update_me;