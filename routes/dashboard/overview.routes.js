const express = require("express");
const getOverviewData = require("../../controllers/dashboard/overview.controller");
const overview_router = express.Router();

overview_router.get("/overview", getOverviewData)

module.exports = overview_router;