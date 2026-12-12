const mongoose = require("mongoose");
const add_stories_seed = require("./story.seed.js");
const add_Timeline_seed = require("./seedTimeline.js");
const add_Places_seed = require("./seedplaces.js");

require("dotenv").config();

let cashed_connection = null;

const db_connection = async () => {
  try {
    const db = process.env.DB;

    if (!db) {
      throw new Error("error in connection string");
    }

    mongoose
      .connect(db)
      .then(() => {
        console.log("DB Connected");
        add_stories_seed();
        console.log("stories add success");
        add_Timeline_seed();
        console.log("timeline add success");
        add_Places_seed();
        console.log("places add success");
      })
      .catch((e) => {
        console.log("DB connection failed", e.message);
      });
  } catch (e) {
    console.log(`DB disconnected due to  ${e.message}`);
  }
};

db_connection()
