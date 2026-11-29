const mongoose = require("mongoose");
require("dotenv").config();


let cashed_connection = null;

const db_connection = async () => {
  try {
    const db = process.env.DB;

    if (!db) {
      throw new Error("error in connection string");
    }

    if (mongoose.connection.readyState === 1) {
      mongoose.connection;
    }

    if (cashed_connection) {
      return cashed_connection;
    }

    cashed_connection = mongoose
      .connect(db, {
        maxPoolSize: 5,
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      })
      .then(() => {
        console.log("DB Connected");
        return mongoose.connection;
      })
      .catch((e) => {
        console.log("DB connection failed", e.message);
        return null
      });

      return await cashed_connection;
  } catch (e) {
    console.log(`DB disconnected due to  ${e.message}`);
  }
};

module.exports = { db_connection };
