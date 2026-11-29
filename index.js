const { db_connection } = require("./config/db");
const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");
const app = express();
const auth_router = require("./routes/auth/auth.routes.js");
const custom_error = require("./middleware/error.middleware.js");

const port = process.env.PORT;
const db = process.env.DB;

db_connection()

app.use(express.json());


app.use("/api/v1/auth", auth_router)





// app.use(custom_error)

app.listen(port, (req, res) => {
  console.log(`server running on port ${port}`);
});
