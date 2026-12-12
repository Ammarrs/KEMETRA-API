const express = require("express");
const router = express.Router();

const login = require("../../controllers/auth/login.controller.js");
const forgot_password = require("../../controllers/auth/forgot_password.controller.js");
const reset_password = require("../../controllers/auth/reset_password.controller.js");
const me = require("../../controllers/auth/me.controller.js");
const update_me = require("../../controllers/auth/update_me.controller.js");
const authentication = require("../../middleware/authentcation.middleware.js");
const register = require("../../controllers/auth/register.controller.js");

router.post("/login", login);
router.get("/me", authentication, me);
router.patch("/me", authentication, update_me);
router.post("/forgot_password", forgot_password);
router.post("/reset_password", reset_password);
router.post("/register", register);

module.exports = router;