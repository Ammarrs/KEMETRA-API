const mongoose = require("mongoose");
const Temple = require("../../models/tour/temple.model");
const Scene = require("../../models/tour/scene.model");
const uploadImage = require("../../services/cloudinary/upload_image.service.js");
const deleteImage = require("../../services/cloudinary/delete_image.service.js");

// CREATE TEMPLE

const createTemple = async (req, res) => {
  let uploadedImage = null;

  try {
    const { name, slug, description, location, period } = req.body;

    if (!name || !slug || !description || !location) {
      return res.status(400).json({
        status: 400,
        message: "Name, slug, description and location are required",
        data: null,
      });
    }

    // Upload image if provided
    if (req.file) {
      uploadedImage = await uploadImage(req.file.buffer, "kemetra/temples");
    }

    const newTemple = await Temple.create({
      name,
      slug,
      description,
      location,
      period,
      thumbnail: uploadedImage,
    });

    return res.status(201).json({
      status: 201,
      message: "Temple created successfully",
      data: newTemple,
    });
  } catch (error) {
    // Remove uploaded image if database creation fails
    if (uploadedImage?.image_id) {
      await deleteImage(uploadedImage.image_id).catch(console.error);
    }

    if (error.code === 11000) {
      return res.status(409).json({
        status: 409,
        message: "Temple slug already exists",
        data: null,
      });
    }

    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

// GET ALL TEMPLES
const getAllTemples = async (req, res) => {
  try {
    const allTemples = await Temple.find({});

    return res.status(200).json({
      status: 200,
      message: "Temples retrieved successfully",
      data: allTemples,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

// GET SINGLE TEMPLE
const getSingleTemple = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid temple ID",
        data: null,
      });
    }

    const temple = await Temple.findById(id);

    if (!temple) {
      return res.status(404).json({
        status: 404,
        message: "Temple not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Temple retrieved successfully",
      data: temple,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

// UPDATE TEMPLE

const updateTemple = async (req, res) => {
  let uploadedImage = null;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid temple ID",
        data: null,
      });
    }

    const temple = await Temple.findById(id);

    if (!temple) {
      return res.status(404).json({
        status: 404,
        message: "Temple not found",
        data: null,
      });
    }

    const allowedFields = [
      "name",
      "slug",
      "description",
      "location",
      "period",
      "model",
      "isPublished",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Upload new thumbnail if provided
    if (req.file) {
      uploadedImage = await uploadImage(req.file.buffer, "kemetra/temples");

      updates.thumbnail = uploadedImage;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        status: 400,
        message: "No valid fields provided for update",
        data: null,
      });
    }

    const updatedTemple = await Temple.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (uploadedImage && temple.thumbnail?.image_id) {
      try {
        await deleteImage(temple.thumbnail.image_id);
      } catch (error) {
        console.error("Old thumbnail cleanup failed:", error.message);
      }
    }

    // Delete previous image only after successful DB update
    if (uploadedImage && temple.thumbnail?.image_id) {
      await deleteImage(temple.thumbnail.image_id);
    }

    return res.status(200).json({
      status: 200,
      message: "Temple updated successfully",
      data: updatedTemple,
    });
  } catch (error) {
    // Clean up new image if update fails
    if (uploadedImage?.image_id) {
      await deleteImage(uploadedImage.image_id).catch(console.error);
    }

    if (error.code === 11000) {
      return res.status(409).json({
        status: 409,
        message: "Temple slug already exists",
        data: null,
      });
    }

    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

// DELETE TEMPLE
const deleteTemple = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid temple ID",
        data: null,
      });
    }

    const deletedTemple = await Temple.findByIdAndDelete(id);

    if (!deletedTemple) {
      return res.status(404).json({
        status: 404,
        message: "Temple not found",
        data: null,
      });
    }

    // Delete thumbnail from Cloudinary
    if (deletedTemple.thumbnail?.image_id) {
      await deleteImage(deletedTemple.thumbnail.image_id);
    }

    // Delete all scenes belonging to this temple
    await Scene.deleteMany({ temple: id });

    return res.status(200).json({
      status: 200,
      message: "Temple and its scenes deleted successfully",
      data: deletedTemple,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

module.exports = {
  createTemple,
  getAllTemples,
  getSingleTemple,
  updateTemple,
  deleteTemple,
};
