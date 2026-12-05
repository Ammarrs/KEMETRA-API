
const express = require("express");
const router = express.Router();
const authentication = require("../../middleware/authentcation.middleware.js");
const get_settings = require("../../controllers/settings/get_settings.controller.js");
const update_settings = require("../../controllers/settings/update_settings.controller.js");


router.get("/", authentication, get_settings);
router.patch("/", authentication, update_settings);

module.exports = router;
