const mongoose = require("mongoose");
const STORY = require("../../models/story/story.model.js");
const uploadImage = require("../../services/cloudinary/upload_image.service.js");
const deleteImage = require("../../services/cloudinary/delete_image.service.js");

const getAllStories = async (req, res) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    const storiesNum = await STORY.countDocuments();
    const totalPages = Math.ceil(storiesNum / limit);
    const skip = (page - 1) * limit;
    const allStories = await STORY.find({}).limit(limit).skip(skip);
    res.status(200).json({
      status: 200,
      message: "stories fetched successfully",
      data: {
        page,
        totalPages,
        allStories,
      },
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const getSingleStory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "invalid story ID",
        data: null,
      });
    }

    const singleStory = await STORY.findById(id);

    if (!singleStory) {
      return res.status(404).json({
        status: 404,
        message: "story not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "story found",
      data: singleStory,
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const updateStory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "invalid story ID",
        data: null,
      });
    }

    const allowedFields = [
      "story_title",
      "story_era",
      "story_status",
      "story_related_place",
      "story_language",
      "story_summary",
      "story_content",
    ];

    const updateData = {};
    const body = req.body || {};

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updateData[field] = req.body[field];
      }
    });

    const oldStory = await STORY.findById(id);

    if (!oldStory) {
      return res.status(404).json({
        status: 404,
        message: "story not found",
        data: null,
      });
    }

    let cover_image = null;

    if (req.file) {
      const cover_image = await uploadImage(req.file.buffer, "story");
      updateData.story_cover = cover_image;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        status: 400,
        message: "no valid fields provided for update",
        data: null,
      });
    }

    // const updatedStory = await STORY.findByIdAndUpdate(id, updateData, {
    //   returnDocument: "after",
    //   runValidators: true,
    //   context: "query",
    // });

    let updatedStory;

    try {
      updatedStory = await STORY.findByIdAndUpdate(id, updateData, {
        returnDocument: "after",
        runValidators: true,
      });
    } catch (updateError) {
      // The database update failed, so the new image is unused.
      if (cover_image?.image_id) {
        try {
          await deleteImage(cover_image.image_id);
        } catch (cleanupError) {
          console.log(
            "Failed to delete newly uploaded image:",
            cleanupError.message,
          );
        }
      }

      throw updateError;
    }

    if (!updatedStory) {
      // The story might have been deleted by another request after
      // the initial findById check.
      if (cover_image?.image_id) {
        try {
          await deleteImage(cover_image.image_id);
        } catch (cleanupError) {
          console.log(
            "Failed to delete newly uploaded image:",
            cleanupError.message,
          );
        }
      }

      return res.status(404).json({
        status: 404,
        message: "story not found",
        data: null,
      });
    }

    // The database now references the new cover, so the old one can be deleted.
    if (
      cover_image &&
      oldStory.story_cover?.image_id &&
      oldStory.story_cover.image_id !== cover_image.image_id
    ) {
      try {
        await deleteImage(oldStory.story_cover.image_id);
      } catch (cleanupError) {
        console.log(
          "Story updated, but the old cover could not be deleted:",
          cleanupError.message,
        );
      }
    }

    if (!updatedStory) {
      return res.status(404).json({
        status: 404,
        message: "story not found",
        data: null,
      });
    }

    if (
      cover_image &&
      oldStory.story_cover?.image_id &&
      oldStory.story_cover.image_id !== cover_image.image_id
    ) {
      try {
        await deleteImage(oldStory.story_cover.image_id);
      } catch (cleanupError) {
        console.log(
          "Story updated, but the old cover could not be deleted:",
          cleanupError.message,
        );
      }
    }

    return res.status(200).json({
      status: 200,
      message: "story updated successfully",
      data: updatedStory,
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const deleteStory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "invalid story ID",
        data: null,
      });
    }
    const deletedStory = await STORY.findByIdAndDelete(id);

    if (!deletedStory) {
      return res.status(404).json({
        status: 404,
        message: "story not found",
        data: null,
      });
    }

    if (deletedStory.story_cover?.image_id) {
      try {
        await deleteImage(deletedStory.story_cover.image_id);
      } catch (cleanupError) {
        console.log(
          "Story deleted, but the cover image could not be removed:",
          cleanupError.message,
        );
      }
    }

    return res.status(200).json({
      status: 200,
      message: "story deleted successfully",
      data: deletedStory,
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const addStory = async (req, res) => {
  try {
    const {
      story_title,
      story_era,
      story_status,
      story_related_place,
      story_language,
      story_summary,
      story_content,
    } = req.body;

    const buffer = req.file.buffer;
    const story_cover = await uploadImage(buffer, "story");

    if (
      !story_title ||
      !story_era ||
      !story_status ||
      !story_related_place ||
      !story_cover ||
      !story_content
    ) {
      return res.status(400).json({
        status: 400,
        message: "check required fields ",
        data: null,
      });
    }

    const newStory = await STORY.create({
      story_title,
      story_era,
      story_status,
      story_related_place,
      story_language,
      story_summary,
      story_cover,
      story_content,
    });

    res.status(201).json({
      status: 201,
      message: "story created successfully",
      data: newStory,
    });
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

const searchStory = async (req, res) => {
  try {
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      data: null,
    });
  }
};

module.exports = {
  getAllStories,
  getSingleStory,
  updateStory,
  deleteStory,
  addStory,
  searchStory,
};
