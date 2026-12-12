const mongoose = require("mongoose");
const USER = require("../../models/user/user.model");

// GET PROFILE

const getProfile = async (req, res, next) => {
  try {
    const userId = req.user_info.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        status: 401,
        message: "Invalid user ID",
        data: null,
      });
    }

    const user = await USER.findById(userId).select(
      "name email location profileImage createdAt"
    );

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Profile retrieved successfully",
      data: {
        id: user._id,
        fullName: user.name,
        email: user.email,
        location: user.location || "",
        profileImage: user.profileImage,
        memberSince: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PROFILE

const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user_info.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        status: 401,
        message: "Invalid user ID",
        data: null,
      });
    }

    const { fullName, email, location } = req.body || {};
    const updates = {};

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim()) {
        return res.status(400).json({
          status: 400,
          message: "Full name is required",
          data: null,
        });
      }

      updates.name = fullName.trim();
    }

    if (email !== undefined) {
      if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ) {
        return res.status(400).json({
          status: 400,
          message: "Invalid email address",
          data: null,
        });
      }

      updates.email = email.trim().toLowerCase();
    }

    if (location !== undefined) {
      if (typeof location !== "string") {
        return res.status(400).json({
          status: 400,
          message: "Invalid location",
          data: null,
        });
      }

      updates.location = location.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        status: 400,
        message: "No profile fields provided",
        data: null,
      });
    }

    const user = await USER.findByIdAndUpdate(
      userId,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("name email location profileImage createdAt");

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Profile updated successfully",
      data: {
        id: user._id,
        fullName: user.name,
        email: user.email,
        location: user.location || "",
        profileImage: user.profileImage,
        memberSince: user.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: 409,
        message: "Email already in use",
        data: null,
      });
    }

    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};