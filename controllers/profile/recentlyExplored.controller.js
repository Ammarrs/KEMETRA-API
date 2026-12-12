const mongoose = require("mongoose");
const RecentlyExplored = require("../../models/profile/recentlyExplored.model");
const Temple = require("../../models/tour/temple.model");

// GET RECENTLY EXPLORED

const getRecentlyExplored = async (req, res, next) => {
  try {
    const userId = req.user_info.id;

    const recentlyExplored = await RecentlyExplored.find({
      user: userId,
    })
      .populate({
        path: "temple",
        match: { isPublished: true },
        select: "name slug description location period thumbnail",
      })
      .sort({ visitedAt: -1 });

    return res.status(200).json({
      status: 200,
      message: "Recently explored places retrieved successfully",
      data: recentlyExplored
        .filter((item) => item.temple)
        .slice(0, 10),
    });
  } catch (error) {
    next(error);
  }
};

// RECORD VISIT

const recordVisit = async (req, res, next) => {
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

    const visit = await RecentlyExplored.findOneAndUpdate(
      {
        user: userId,
        temple: templeId,
      },
      {
        $set: {
          visitedAt: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      status: 200,
      message: "Visit recorded successfully",
      data: visit,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecentlyExplored,
  recordVisit,
};