const { db_connection } = require("./config/db");
const cors = require("cors");
const express = require("express");
require("dotenv").config();

const stories_router = require("./routes/stories/stories.routes.js");
const timeline_router = require("./routes/timeline/timeline.routes.js");
const Places_router = require("./routes/places/places.routes.js");
const temple_router = require("./routes/tour/temple.routes.js");
const scene_router = require("./routes/tour/scene.routes.js");
const auth_router = require("./routes/auth/auth.routes.js");
const settings_routes = require("./routes/settings/settings.routes.js");
const profile_router = require("./routes/profile/profile.routes.js");
const overview_router = require("./routes/dashboard/overview.routes.js");

const custom_error = require("./middleware/error.middleware.js");

const app = express();
const port = process.env.PORT || 3000;

const allowedFront = [
  ...(process.env.STATUS === "development"
    ? [
        "http://localhost:5173",
        "https://localhost:5173",
        "http://localhost:5174",
        "https://localhost:5174",
        "https://localhost:3000",
      ]
    : [
      "http://localhost:5173",
        "https://kemetra-gilt.vercel.app",
        "https://kemetra-an9slqo4m-ammarrs-projects.vercel.app",
      ]),
  process.env.FRONT_URL?.replace(/\/+$/, ""),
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
  }),
);

app.use(express.json());

app.use(async (req, res, next) => {
  try {
    const connection = await db_connection();

    if (!connection) {
      return res.status(503).json({
        status: 503,
        message: "Database connection unavailable",
        data: null,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
});

app.get("/", (req, res) => {
  res.send("Welcome to Home");
});

app.use("/api/v1/stories", stories_router);
app.use("/api/v1/timeline", timeline_router);
app.use("/api/v1/places", Places_router);
app.use("/api/v1/temples", temple_router);
app.use("/api/v1/scenes", scene_router);
app.use("/api/v1/auth", auth_router);
app.use("/api/v1/settings", settings_routes);
app.use("/api/v1/profile", profile_router);
app.use("/api/v1/admin/dashboard", overview_router);

app.use((req, res) => {
  return res.status(404).json({
    status: 404,
    message: "Route not found",
    data: null,
  });
});

app.use(custom_error);

app.listen(port, () => {
  console.log(`http://localhost:${port}/`);
  console.log(`server running on port ${port}`);
});
