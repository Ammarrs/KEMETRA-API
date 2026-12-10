const { db_connection } = require("./config/db");
const cors = require("cors");
const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");
const stories_router = require("./routes/stories/stories.route");
const temple_router = require("./routes/tour/temple.routes.js")
const scene_router = require("./routes/tour/scene.routes.js")
const app = express();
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

const allowedFront = [process.env.STATUS === "development" ? "http://localhost:5173" : "",
  process.env.FRONT_URL
]

app.use(cors({
  origin: (front_origin, next) => {
    if(!front_origin) {
      return next(null, true)
    }
    if(allowedFront.includes(front_origin)) {
      return next(null, true)
    }

    return next(new Error("blocked access"))
  }
}))

app.get("/", (req, res) => {
  res.send("Welcome to Home");
});

app.use("/api/v1/stories", stories_router);
app.use("/api/v1/temples", temple_router);
app.use("/api/v1/scenes", scene_router);

app.use((req, res) => {
  return res.status(404).json({
    status: "404",
    message: "Route not found",
    data: null,
  });
});

app.listen(port, (req, res) => {
  console.log("http://localhost:3000/");
  console.log(`server running on port ${port}`);
});
