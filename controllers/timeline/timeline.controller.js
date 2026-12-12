const mongoose = require("mongoose");
const TIMELINE = require("../../models/timeline/timeline.model.js");

const fields = [
  "name",
  "slug",
  "period",
  "category",
  "subtitle",
  "description",
  "landscape",
  "focus",
  "closer",
  "imageDescription",
  "relatedPlace",
  "relatedStory",
  "sourceNote",
  "certainty",
  "status",
  "order",
];
const requiredFields = ["name", "slug", "period", "category", "subtitle", "description"];
const send = (res, status, message, data = null) => res.status(status).json({ status, message, data });
const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const pickFields = (body = {}) => Object.fromEntries(fields.filter((key) => Object.prototype.hasOwnProperty.call(body, key)).map((key) => [key, body[key]]));
const handleError = (res, error) => {
  if (error.code === 11000) return send(res, 409, "Timeline slug already exists");
  if (error.name === "ValidationError" || error.name === "CastError") return send(res, 400, error.message);
  console.error("Timeline error:", error);
  return send(res, 500, "Internal server error");
};

const getPublicTimeline = async (req, res) => {
  try {
    const data = await TIMELINE.find({ status: "Published" }).sort({ order: 1, _id: 1 });
    return send(res, 200, "Published timeline retrieved successfully", data);
  } catch (error) { return handleError(res, error); }
};

const getAdminTimeline = async (req, res) => {
  try {
    const query = {};
    if (req.query.status && req.query.status !== "all") {
      if (!["Draft", "Published", "Archived"].includes(req.query.status)) return send(res, 400, "Invalid status");
      query.status = req.query.status;
    }
    const data = await TIMELINE.find(query).sort({ order: 1, _id: 1 });
    return send(res, 200, "Timeline milestones retrieved successfully", data);
  } catch (error) { return handleError(res, error); }
};

const getSingleMilestone = async (req, res) => {
  try {
    if (!validId(req.params.id)) return send(res, 400, "Invalid milestone ID");
    const data = await TIMELINE.findById(req.params.id);
    if (!data) return send(res, 404, "Milestone not found");
    return send(res, 200, "Milestone retrieved successfully", data);
  } catch (error) { return handleError(res, error); }
};

const addMilestone = async (req, res) => {
  try {
    const body = pickFields(req.body);
    if (requiredFields.some((key) => typeof body[key] !== "string" || !body[key].trim())) return send(res, 400, "Required milestone fields are missing");
    const data = await TIMELINE.create(body);
    return send(res, 201, "Milestone created successfully", data);
  } catch (error) { return handleError(res, error); }
};

const updateMilestone = async (req, res) => {
  try {
    if (!validId(req.params.id)) return send(res, 400, "Invalid milestone ID");
    const updates = pickFields(req.body);
    if (!Object.keys(updates).length) return send(res, 400, "No valid fields provided");
    if (requiredFields.some((key) => key in updates && (typeof updates[key] !== "string" || !updates[key].trim()))) return send(res, 400, "Required milestone fields cannot be empty");
    const data = await TIMELINE.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
    if (!data) return send(res, 404, "Milestone not found");
    return send(res, 200, "Milestone updated successfully", data);
  } catch (error) { return handleError(res, error); }
};

const deleteMilestone = async (req, res) => {
  try {
    if (!validId(req.params.id)) return send(res, 400, "Invalid milestone ID");
    const data = await TIMELINE.findByIdAndDelete(req.params.id);
    if (!data) return send(res, 404, "Milestone not found");
    return send(res, 200, "Milestone deleted successfully", data);
  } catch (error) { return handleError(res, error); }
};

const reorderMilestones = async (req, res) => {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length || ids.some((id) => !validId(id))) return send(res, 400, "Provide unique valid milestone IDs in order");
    const existing = await TIMELINE.find({}, "_id").lean();
    if (existing.length !== ids.length || existing.some((item) => !ids.includes(String(item._id)))) return send(res, 400, "Ordering must include every milestone exactly once");
    const operations = ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } }));
    await TIMELINE.bulkWrite(operations);
    const data = await TIMELINE.find({}).sort({ order: 1, _id: 1 });
    return send(res, 200, "Timeline reordered successfully", data);
  } catch (error) { return handleError(res, error); }
};

module.exports = { getPublicTimeline, getAdminTimeline, getSingleMilestone, addMilestone, updateMilestone, deleteMilestone, reorderMilestones };
