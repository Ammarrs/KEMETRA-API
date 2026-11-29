const STORY = require("../../models/story/story.model.js");

const getAllStories = async (req, res) => {
  try {
    const stories = await STORY.find({});
  } catch (e) {
    console.log(e.message);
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
  }
};

const deleteStory = async (req, res) => {
  try {
  } catch (e) {
    console.log(e.message);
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
      res.status(400).json({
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
  }
};

const searchStory = async (req, res) => {
  try {
  } catch (e) {
    console.log(e.message);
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
