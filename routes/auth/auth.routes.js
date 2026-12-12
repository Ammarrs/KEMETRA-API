const express = require("express");
const router = express.Router();

const login = require("../../controllers/auth/login.controller.js");
const forgot_password = require("../../controllers/auth/forgot_password.controller.js");
const reset_password = require("../../controllers/auth/reset_password.controller.js");
const me = require("../../controllers/auth/me.controller.js");
const register = require("../../controllers/auth/register.controller.js");

router.post("/login", login);
router.post("/forgot_password", forgot_password);
router.get("/me", me);
router.post("/reset_password", reset_password);
router.post("/register", register);

module.exports = router;