const { db_connection } = require("./config/db");
const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");
const stories_router = require("./routes/stories/stories.route");
const app = express();
const auth_router = require("./routes/auth/auth.routes.js");
const settings_routes = require("./routes/settings/settings.routes.js");
const custom_error = require("./middleware/error.middleware.js");
app.use(express.json());

const port = process.env.PORT;
const db = process.env.DB;

db_connection();

app.get("/", (req, res) => {
  res.send("Welcome to Home");
});

app.use("/api/v1/stories", stories_router);
app.use("/api/v1/auth", auth_router)
app.use("/api/v1/settings", settings_routes);

app.use((req, res) => {
  return res.status(404).json({
    status: "404",
    message: "Route not found",
    data: null,
  });
});







app.use(custom_error)

app.listen(port, (req, res) => {
  console.log("http://localhost:3000/");
  console.log(`server running on port ${port}`);
});
