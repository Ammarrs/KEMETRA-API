const mongoose = require("mongoose");
const Temple = require("../../models/tour/temple.model.js");

const allowed = ["name", "slug", "description", "location", "period", "era", "type", "guide", "status"];
const required = ["name", "slug", "description", "location"];
const reply = (res, status, message, data = null) => res.status(status).json({ status, message, data });
const pick = (body = {}) => Object.fromEntries(allowed.filter((key) => Object.prototype.hasOwnProperty.call(body, key)).map((key) => [key, body[key]]));
const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const fail = (res, error) => {
  if (error.code === 11000) return reply(res, 409, "Place slug already exists");
  if (["ValidationError", "CastError"].includes(error.name)) return reply(res, 400, error.message);
  console.error("Places API error:", error);
  return reply(res, 500, "Internal server error");
};

const getPublicPlaces = async (req, res) => {
  try {
    const data = await Temple.find({ $or: [{ status: "Published" }, { status: { $exists: false }, isPublished: true }] }).select("-model").sort({ name: 1 });
    return reply(res, 200, "Published places retrieved successfully", data);
  } catch (error) { return fail(res, error); }
};

const getPublicPlace = async (req, res) => {
  try {
    if (!validId(req.params.id)) return reply(res, 400, "Invalid place ID");
    const data = await Temple.findOne({ _id: req.params.id, $or: [{ status: "Published" }, { status: { $exists: false }, isPublished: true }] }).select("-model");
    return data ? reply(res, 200, "Place retrieved successfully", data) : reply(res, 404, "Place not found");
  } catch (error) { return fail(res, error); }
};

const getAdminPlaces = async (req, res) => {
  try {
    const query = {};
    if (req.query.status && req.query.status !== "all") {
      if (!["Draft", "Published", "Archived"].includes(req.query.status)) return reply(res, 400, "Invalid status");
      query.status = req.query.status;
    }
    const data = await Temple.find(query).select("-model").sort({ name: 1 });
    return reply(res, 200, "Places retrieved successfully", data);
  } catch (error) { return fail(res, error); }
};

const createPlace = async (req, res) => {
  try {
    const data = pick(req.body);
    if (required.some((key) => typeof data[key] !== "string" || !data[key].trim())) return reply(res, 400, "Name, slug, description and location are required");
    if (data.status === "Published") data.isPublished = true;
    const place = await Temple.create(data);
    return reply(res, 201, "Place created successfully", place);
  } catch (error) { return fail(res, error); }
};

const updatePlace = async (req, res) => {
  try {
    if (!validId(req.params.id)) return reply(res, 400, "Invalid place ID");
    const updates = pick(req.body);
    if (!Object.keys(updates).length) return reply(res, 400, "No valid fields provided");
    if (required.some((key) => key in updates && (typeof updates[key] !== "string" || !updates[key].trim()))) return reply(res, 400, "Required fields cannot be empty");
    if (updates.status) updates.isPublished = updates.status === "Published";
    const place = await Temple.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true }).select("-model");
    return place ? reply(res, 200, "Place updated successfully", place) : reply(res, 404, "Place not found");
  } catch (error) { return fail(res, error); }
};

const deletePlace = async (req, res) => {
  try {
    if (!validId(req.params.id)) return reply(res, 400, "Invalid place ID");
    // Archive rather than hard-delete: preserve related stories, scenes and media.
    const place = await Temple.findByIdAndUpdate(req.params.id, { $set: { status: "Archived", isPublished: false } }, { new: true }).select("-model");
    return place ? reply(res, 200, "Place archived successfully", place) : reply(res, 404, "Place not found");
  } catch (error) { return fail(res, error); }
};

module.exports = { getPublicPlaces, getPublicPlace, getAdminPlaces, createPlace, updatePlace, deletePlace };
