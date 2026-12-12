const express = require("express");
const router = express.Router();

const login = require("../../controllers/auth/login.controller.js");
const forgot_password = require("../../controllers/auth/forgot_password.controller.js");
const me = require("../../controllers/auth/me.controller.js");
const update_me = require("../../controllers/auth/update_me.controller.js");
const authentication = require("../../middleware/authentcation.middleware.js");

router.post("/login", login);
router.post("/forgot_password", forgot_password);
router.get("/me", authentication, me);
router.patch("/me", authentication, update_me);
module.exports = router;