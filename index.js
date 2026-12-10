const { db_connection } = require("./config/db");
const cors = require("cors");
const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");
const stories_router = require("./routes/stories/stories.routes.js");
const temple_router = require("./routes/tour/temple.routes.js")
const scene_router = require("./routes/tour/scene.routes.js")
const app = express();
const auth_router = require("./routes/auth/auth.routes.js");
const settings_routes = require("./routes/settings/settings.routes.js");
const custom_error = require("./middleware/error.middleware.js");
const overview_router = require("./routes/dashboard/overview.routes.js");
app.use(express.json());

const port = process.env.PORT;
const db = process.env.DB;

app.use(async (req, res, next) => {
  try {
    await db_connection();
    next();
  } catch (error) {
    next(error);
  }
});

const allowedFront = [
  "http://localhost:5173",
  process.env.FRONT_URL?.replace(/\/$/, ""),
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedFront.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked Origin:", origin);
      return callback(new Error("Blocked by CORS"));
    },
  })
);

app.get("/", (req, res) => {
  res.send("Welcome to Home");
});

app.use("/api/v1/stories", stories_router);
app.use("/api/v1/temples", temple_router);
app.use("/api/v1/scenes", scene_router);
app.use("/api/v1/auth", auth_router)
app.use("/api/v1/settings", settings_routes);
app.use("/api/v1/admin/dashboard", overview_router);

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
