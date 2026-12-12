const mongoose = require("mongoose");
const USER = require("../../models/user/user.model");

const {
  uploadProfileImage,
  deleteProfileImage,
} = require("../../services/profile/profileImage.service");

// UPDATE PROFILE IMAGE

const updateProfileImage = async (req, res, next) => {
  let uploadedImage = null;
  let imageSaved = false;

  try {
    const userId = req.user_info.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        status: 401,
        message: "Invalid user ID",
        data: null,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        status: 400,
        message: "Profile image is required",
        data: null,
      });
    }

    const user = await USER.findById(userId);

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
        data: null,
      });
    }

    const oldImageId = user.profileImage?.image_id;

    uploadedImage = await uploadProfileImage(
      req.file.buffer
    );

    user.profileImage = {
      image_url: uploadedImage.image_url,
      image_id: uploadedImage.image_id,
    };

    await user.save();

    imageSaved = true;

    if (oldImageId && oldImageId !== uploadedImage.image_id) {
      try {
        await deleteProfileImage(oldImageId);
      } catch (error) {
        console.error("Failed to delete old profile image");
      }
    }

    return res.status(200).json({
      status: 200,
      message: "Profile image updated successfully",
      data: {
        profileImage: user.profileImage,
      },
    });

  } catch (error) {
    if (uploadedImage?.image_id && !imageSaved) {
      try {
        await deleteProfileImage(uploadedImage.image_id);
      } catch (cleanupError) {
        console.error("Failed to clean up uploaded image");
      }
    }

    next(error);
  }
};

module.exports = {
  updateProfileImage,
};