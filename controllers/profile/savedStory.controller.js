const mongoose = require("mongoose");
const SavedStory = require("../../models/profile/savedStory.model");
const Story = require("../../models/story/story.model");

// GET SAVED STORIES

const getSavedStories = async (req, res, next) => {
  try {
    const userId = req.user_info.id;

    const savedStories = await SavedStory.find({
      user: userId,
    })
      .populate({
        path: "story",
        match: { story_status: "Published" },
        select: "story_title story_era story_related_place story_language story_summary story_cover",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 200,
      message: "Saved stories retrieved successfully",
      data: savedStories.filter((item) => item.story),
    });
  } catch (error) {
    next(error);
  }
};

// SAVE STORY

const saveStory = async (req, res, next) => {
  try {
    const userId = req.user_info.id;
    const { storyId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(storyId)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid story ID",
        data: null,
      });
    }

    const story = await Story.findOne({
      _id: storyId,
      story_status: "Published",
    });

    if (!story) {
      return res.status(404).json({
        status: 404,
        message: "Published story not found",
        data: null,
      });
    }

    const savedStory = await SavedStory.create({
      user: userId,
      story: storyId,
    });

    return res.status(201).json({
      status: 201,
      message: "Story saved successfully",
      data: savedStory,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: 409,
        message: "Story already saved",
        data: null,
      });
    }

    next(error);
  }
};

// REMOVE SAVED STORY

const removeSavedStory = async (req, res, next) => {
  try {
    const userId = req.user_info.id;
    const { storyId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(storyId)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid story ID",
        data: null,
      });
    }

    const removedStory = await SavedStory.findOneAndDelete({
      user: userId,
      story: storyId,
    });

    if (!removedStory) {
      return res.status(404).json({
        status: 404,
        message: "Saved story not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Story removed successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSavedStories,
  saveStory,
  removeSavedStory,
};