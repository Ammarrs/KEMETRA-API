const STORY = require("../models/story/story.model");
const { stories_data_batch1 } = require("./story_data");

const add_stories_seed = async () => {
  let flag = true;

  try {
    if(flag) {
      await STORY.insertMany(stories_data_batch1);
      flag = false
    } else {
      throw Error("Products added already");
    }
  } catch (e) {
    console.log(e.message)
  }
}

module.exports = add_stories_seed