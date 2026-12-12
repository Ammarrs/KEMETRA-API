
const USER = require("../../models/user/user.model.js");
const bcrypt = require("bcryptjs");

const register = async (req, res, next) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        status: 400,
        message: "Content can not be empty!",
        data: null,
      });
    }

    const { name, email, password, heritageStoriesUpdates } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        status: 400,
        message: "Name, email and password are required",
        data: null,
      });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        status: 400,
        message: "Name, email and password must be strings",
        data: null,
      });
    }

    if (
      heritageStoriesUpdates !== undefined &&
      typeof heritageStoriesUpdates !== "boolean"
    ) {
      return res.status(400).json({
        status: 400,
        message: "heritageStoriesUpdates must be a boolean",
        data: null,
      });
    }

    if (
      password.length < 12 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        status: 400,
        message: "Password must be at least 12 characters and no more than 72 bytes",
        data: null,
      });
    }

    if (name.trim() === "") {
      return res.status(400).json({
        status: 400,
        message: "Name cannot be empty",
        data: null,
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        status: 400,
        message: "Invalid email address",
        data: null,
      });
    }

    const existingUser = await USER.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        status: 409,
        message: "Email already exists",
        data: null,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await USER.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      heritageStoriesUpdates,
    });

    return res.status(201).json({
      status: 201,
      message: "User registered successfully",
      data: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        heritageStoriesUpdates: newUser.heritageStoriesUpdates,
      },
    });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({
        status: 409,
        message: "Email already exists",
        data: null,
      });
    }

    next(e);
  }
};

module.exports = register;
