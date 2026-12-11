const uploadImage = require("../cloudinary/upload_image.service.js");
const deleteImage = require("../cloudinary/delete_image.service.js");

const uploadProfileImage = async (buffer) => {
  if (!buffer) {
    throw new Error("Profile image is required");
  }

  return await uploadImage(
    buffer,
    "kemetra/profiles"
  );
};

const deleteProfileImage = async (imageId) => {
  if (!imageId) {
    return;
  }

  return await deleteImage(imageId);
};

module.exports = {
  uploadProfileImage,
  deleteProfileImage,
};