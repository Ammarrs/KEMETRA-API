const express = require("express");
const router = express.Router();
const places = require("../../controllers/places/places.controller.js");
const authentication = require("../../middleware/authentcation.middleware.js");
const authorization = require("../../middleware/authorization.middlewre.js");

router.get("/", places.getPublicPlaces);
router.get("/admin", authentication, authorization("admin"), places.getAdminPlaces);
router.post("/admin", authentication, authorization("admin"), places.createPlace);
router.patch("/admin/:id", authentication, authorization("admin"), places.updatePlace);
router.delete("/admin/:id", authentication, authorization("admin"), places.deletePlace);
router.get("/:id", places.getPublicPlace);

module.exports = router;
