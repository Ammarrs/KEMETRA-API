const mongoose = require("mongoose");
const SavedPlace = require("../../models/profile/savedPlace.model");
const Temple = require("../../models/tour/temple.model");

// GET SAVED PLACES

const getSavedPlaces = async (req, res, next) => {
  try {
    const userId = req.user_info.id;

    const savedPlaces = await SavedPlace.find({
      user: userId,
    })
      .populate({
        path: "temple",
        match: { isPublished: true },
        select: "name slug description location period thumbnail",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 200,
      message: "Saved places retrieved successfully",
      data: savedPlaces.filter((place) => place.temple),
    });
  } catch (error) {
    next(error);
  }
};

// SAVE PLACE

const savePlace = async (req, res, next) => {
  try {
    const userId = req.user_info.id;
    const { templeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(templeId)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid temple ID",
        data: null,
      });
    }

    const temple = await Temple.findOne({
      _id: templeId,
      isPublished: true,
    });

    if (!temple) {
      return res.status(404).json({
        status: 404,
        message: "Published temple not found",
        data: null,
      });
    }

    const savedPlace = await SavedPlace.create({
      user: userId,
      temple: templeId,
    });

    return res.status(201).json({
      status: 201,
      message: "Place saved successfully",
      data: savedPlace,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: 409,
        message: "Place already saved",
        data: null,
      });
    }

    next(error);
  }
};

// REMOVE SAVED PLACE

const removeSavedPlace = async (req, res, next) => {
  try {
    const userId = req.user_info.id;
    const { templeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(templeId)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid temple ID",
        data: null,
      });
    }

    const removedPlace = await SavedPlace.findOneAndDelete({
      user: userId,
      temple: templeId,
    });

    if (!removedPlace) {
      return res.status(404).json({
        status: 404,
        message: "Saved place not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Place removed successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSavedPlaces,
  savePlace,
  removeSavedPlace,
};