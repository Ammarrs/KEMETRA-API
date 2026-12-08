
const express = require("express");
const router = express.Router();

const {
  createScene,
  getTempleScenes,
  getSingleScene,
  updateScene,
  deleteScene,
} = require("../../controllers/tour/scene.controller");

// /api/tours/:templeId/scenes
router.post("/temple/:templeId", createScene);
router.get("/temple/:templeId", getTempleScenes);

// /api/scenes/:id
router.get("/:id", getSingleScene);
router.patch("/:id", updateScene);
router.delete("/:id", deleteScene);

module.exports = router;
