const express = require("express");
const {
  getAllStories,
  getSingleStory,
  updateStory,
  deleteStory,
  addStory,
  searchStory,
} = require("../../controllers/story/story.controller");
const upload = require("../../middlewares/multer.middleware");

const stories_router = express.Router();

stories_router.get("/", getAllStories); //get all stories
stories_router.post("/add", upload.single("story_cover"), addStory); //get all stories
stories_router.get("/search", searchStory); //get all stories
stories_router.get("/:id", getSingleStory); //get all stories
stories_router.patch("/:id", upload.single("story_cover"), updateStory); //get all stories
stories_router.delete("/:id", deleteStory); //get all stories

module.exports = stories_router;
