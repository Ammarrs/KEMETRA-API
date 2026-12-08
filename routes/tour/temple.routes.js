const express = require("express");
const upload = require("../../middlewares/multer.middleware");
const router = express.Router();


const {
  createTemple,
  getAllTemples,
  getSingleTemple,
  updateTemple,
  deleteTemple,
} = require("../../controllers/tour/temple.controller");

// /api/tours
router.post("/", upload.single("thumbnail"), createTemple);
router.get("/", getAllTemples);

// /api/tours/:id
router.get("/:id", getSingleTemple);
router.patch("/:id", upload.single("thumbnail"), updateTemple);
router.delete("/:id", deleteTemple);

module.exports = router;
