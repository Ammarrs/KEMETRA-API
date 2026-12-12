const express = require("express");
const router = express.Router();
const timeline = require("../../controllers/timeline/timeline.controller.js");
const authentication = require("../../middleware/authentcation.middleware.js");
const authorization = require("../../middleware/authorization.middlewre.js");

router.get("/", timeline.getPublicTimeline);
router.use("/admin", authentication, authorization("admin"));
router.get("/admin", timeline.getAdminTimeline);
router.get("/admin/:id", timeline.getSingleMilestone);
router.post("/admin", timeline.addMilestone);
router.patch("/admin/reorder", timeline.reorderMilestones);
router.patch("/admin/:id", timeline.updateMilestone);
router.delete("/admin/:id", timeline.deleteMilestone);

module.exports = router;
