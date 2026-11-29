const { db_connection } = require("./config/db");
const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");
const stories_router = require("./routes/stories/stories.route");
const app = express();
app.use(express.json());

const port = process.env.PORT;
const db = process.env.DB;

db_connection();

app.get("/", (req, res) => {
  res.send("Welcome to Home");
});

app.use("/api/v1/stories", stories_router);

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
