const STORY = require("../../models/story/story.model.js");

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
      data: allStories,
    });
  }
};

const getSingleStory = async (req, res) => {
  try {
  } catch (e) {
    console.log(e.message);
  }
};

const updateStory = async (req, res) => {
  try {
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: allStories,
    });
  }
};

const deleteStory = async (req, res) => {
  try {
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: allStories,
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
    } = req.body;
    if (
      !story_title ||
      !story_era ||
      !story_status ||
      !story_related_place ||
      !story_language ||
      !story_summary
    ) {
      return res.status(400).json({
        status: 400,
        message: "all fields are required",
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
      data: allStories,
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
      data: allStories,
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
