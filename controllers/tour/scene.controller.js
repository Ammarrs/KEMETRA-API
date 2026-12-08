
const mongoose = require("mongoose");
const Temple = require("../../models/tour/temple.model");
const Scene = require("../../models/tour/scene.model");

// Validate navigation hotspot destinations
const validateHotspots = async (hotspots, templeId) => {
  if (!Array.isArray(hotspots)) return false;

  for (const hotspot of hotspots) {
    if (hotspot.type === "navigation") {
      if (!mongoose.Types.ObjectId.isValid(hotspot.targetScene)) {
        return false;
      }

      const target = await Scene.findOne({
        _id: hotspot.targetScene,
        temple: templeId,
      });

      if (!target) return false;
    }
  }

  return true;
};

// CREATE SCENE
const createScene = async (req, res) => {
  try {
    const { templeId } = req.params;
    const {
      title,
      description,
      camera,
      hotspots,
      order,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(templeId)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid temple ID",
        data: null,
      });
    }

    if (!title) {
      return res.status(400).json({
        status: 400,
        message: "Scene title is required",
        data: null,
      });
    }

    const temple = await Temple.findById(templeId);

    if (!temple) {
      return res.status(404).json({
        status: 404,
        message: "Temple not found",
        data: null,
      });
    }

    if (hotspots !== undefined) {
      const validHotspots = await validateHotspots(
        hotspots,
        templeId
      );

      if (!validHotspots) {
        return res.status(400).json({
          status: 400,
          message: "Invalid hotspot or navigation destination",
          data: null,
        });
      }
    }

    const newScene = await Scene.create({
      temple: templeId,
      title,
      description,
      camera,
      hotspots,
      order,
    });

    return res.status(201).json({
      status: 201,
      message: "Scene created successfully",
      data: newScene,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

// GET ALL SCENES OF A TEMPLE
const getTempleScenes = async (req, res) => {
  try {
    const { templeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(templeId)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid temple ID",
        data: null,
      });
    }

    const temple = await Temple.findById(templeId);

    if (!temple) {
      return res.status(404).json({
        status: 404,
        message: "Temple not found",
        data: null,
      });
    }

    const scenes = await Scene.find({ temple: templeId })
      .sort({ order: 1 });

    return res.status(200).json({
      status: 200,
      message: "Temple scenes retrieved successfully",
      data: scenes,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

// GET SINGLE SCENE
const getSingleScene = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid scene ID",
        data: null,
      });
    }

    const scene = await Scene.findById(id)
      .populate("temple", "name slug")
      .populate("hotspots.targetScene", "title order");

    if (!scene) {
      return res.status(404).json({
        status: 404,
        message: "Scene not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Scene retrieved successfully",
      data: scene,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

// UPDATE SCENE
const updateScene = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid scene ID",
        data: null,
      });
    }

    const scene = await Scene.findById(id);

    if (!scene) {
      return res.status(404).json({
        status: 404,
        message: "Scene not found",
        data: null,
      });
    }

    const allowedFields = [
      "title",
      "description",
      "camera",
      "hotspots",
      "order",
      "isPublished",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        status: 400,
        message: "No valid fields provided for update",
        data: null,
      });
    }

    if (updates.hotspots !== undefined) {
      const validHotspots = await validateHotspots(
        updates.hotspots,
        scene.temple
      );

      if (!validHotspots) {
        return res.status(400).json({
          status: 400,
          message: "Invalid hotspot or navigation destination",
          data: null,
        });
      }
    }

    const updatedScene = await Scene.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      status: 200,
      message: "Scene updated successfully",
      data: updatedScene,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

// DELETE SCENE
const deleteScene = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid scene ID",
        data: null,
      });
    }

    const deletedScene = await Scene.findByIdAndDelete(id);

    if (!deletedScene) {
      return res.status(404).json({
        status: 404,
        message: "Scene not found",
        data: null,
      });
    }

    // Remove navigation hotspots pointing to the deleted scene
    await Scene.updateMany(
      { "hotspots.targetScene": id },
      {
        $pull: {
          hotspots: { targetScene: id },
        },
      }
    );

    return res.status(200).json({
      status: 200,
      message: "Scene deleted successfully",
      data: deletedScene,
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
  createScene,
  getTempleScenes,
  getSingleScene,
  updateScene,
  deleteScene,
};
