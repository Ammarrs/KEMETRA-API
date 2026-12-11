const express = require("express");

const authentcation = require("../../middleware/authentcation.middleware.js");

const upload = require("../../middlewares/multer.middleware.js");

const {
  getProfile,
  updateProfile,
} = require("../../controllers/profile/profile.controller.js");

const {
  updateProfileImage,
} = require("../../controllers/profile/profileImage.controller.js");

const {
  getSavedPlaces,
  savePlace,
  removeSavedPlace,
} = require("../../controllers/profile/savedPlace.controller.js");

const {
  getSavedStories,
  saveStory,
  removeSavedStory,
} = require("../../controllers/profile/savedStory.controller.js");

const {
  getRecentlyExplored,
  recordVisit,
} = require("../../controllers/profile/recentlyExplored.controller.js");

const router = express.Router();

// PROFILE

router.get("/", authentcation, getProfile);

router.patch("/", authentcation, updateProfile);

// PROFILE IMAGE

router.patch(
  "/image",
  authentcation,
  upload.single("image"),
  updateProfileImage
);

// SAVED PLACES

router.get("/saved-places", authentcation, getSavedPlaces);

router.post("/saved-places/:templeId", authentcation, savePlace);

router.delete("/saved-places/:templeId", authentcation, removeSavedPlace);

// SAVED STORIES

router.get("/saved-stories", authentcation, getSavedStories);

router.post("/saved-stories/:storyId", authentcation, saveStory);

router.delete("/saved-stories/:storyId", authentcation, removeSavedStory);

// RECENTLY EXPLORED

router.get("/recently-explored", authentcation, getRecentlyExplored);

router.post("/recently-explored/:templeId", authentcation, recordVisit);

module.exports = router;