const mongoose = require("mongoose");
const STORY = require("../../models/story/story.model.js");
const uploadImage = require("../../services/upload_image.service.js");

const getAllStories = async (req, res) => {
  try {
    const allStories = await STORY.find({});
    res.status(200).json({
      status: 200,
      message: "stories fetched successfully",
      data: allStories,
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const getSingleStory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "invalid story ID",
        data: null,
      });
    }

    const singleStory = await STORY.findById(id);

    if (!singleStory) {
      return res.status(404).json({
        status: 404,
        message: "story not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "story found",
      data: singleStory,
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const updateStory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "invalid story ID",
        data: null,
      });
    }
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const deleteStory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "invalid story ID",
        data: null,
      });
    }
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const addStory = async (req, res) => {
  try {
    const {
      story_title,
      story_era,
      story_status,
      story_related_place,
      story_language,
      story_summary,
      story_content,
    } = req.body;

    const buffer = req.file.buffer;
    const story_cover = await uploadImage(buffer, "story");

    if (
      !story_title ||
      !story_era ||
      !story_status ||
      !story_related_place ||
      !story_cover ||
      !story_content
    ) {
      return res.status(400).json({
        status: 400,
        message: "check required fields ",
        data: null,
      });
    }

    const newStory = await STORY.create({
      story_title,
      story_era,
      story_status,
      story_related_place,
      story_language,
      story_summary,
      story_cover,
      story_content,
    });

    res.status(201).json({
      status: 201,
      message: "story created successfully",
      data: newStory,
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const searchStory = async (req, res) => {
  try {
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

module.exports = {
  getAllStories,
  getSingleStory,
  updateStory,
  deleteStory,
  addStory,
  searchStory,
};
