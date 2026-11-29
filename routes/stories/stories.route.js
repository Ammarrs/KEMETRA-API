const express = require("express");
const {
  getAllStories,
  getSingleStory,
  updateStory,
  deleteStory,
  addStory,
  searchStory,
} = require("../../controllers/story/story.controller");

const stories_router = express.Router();

stories_router.get("/", getAllStories); //get all stories
stories_router.get("/:id", getSingleStory); //get all stories
stories_router.post("/add", addStory); //get all stories
stories_router.patch("/:id", updateStory); //get all stories
stories_router.delete("/:id", deleteStory); //get all stories
stories_router.get("/search", searchStory); //get all stories

module.exports = stories_router;
