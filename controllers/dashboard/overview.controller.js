const STORY = require("../../models/story/story.model.js");
const TEMPLE = require("../../models/tour/temple.model");

const getOverviewData = async (req, res) => {
  // const { range = "month" } = req.query;
  // const storiesNum = await STORY.countDocuments();
  // const publishedStoriesCount = await STORY.countDocuments({
  //   story_status: "Published",
  // });
  // const draftStoriesCount = await STORY.countDocuments({
  //   story_status: "Draft",
  // });
  // // const AudioRecordsCount = await AUDIO.countDocuments()
  // // const placesCount = await PLACE.countDocuments()
  // const all3DExpCount = await TEMPLE.countDocuments({
  //   "model.status": "ready",
  //   isPublished: true,
  // });

  try {
    const [
      storiesNum,
      publishedStoriesCount,
      draftStoriesCount,
      all3DExpCount,
    ] = await Promise.all([
      STORY.countDocuments(),

      STORY.countDocuments({
        story_status: "Published",
      }),

      STORY.countDocuments({
        story_status: "Draft",
      }),

      TEMPLE.countDocuments({
        "model.status": "ready",
        isPublished: true,
      }),

      // AUDIO.countDocuments()
      // PLACES.countDocuments()
    ]);

    return res.status(200).json({
      status: 200,
      message: "data retrieved successfully",
      data: {
        storiesNum,
        publishedStoriesCount,
        draftStoriesCount,
        all3DExpCount,
        // AudioRecordsCount,
        // placesCount,
      },
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "Failed to retrieve dashboard data",
    });
  }
};

module.exports = getOverviewData
