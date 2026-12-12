const USER = require("../../models/user/user.model.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 400,
        message: "Email and password are required",
        data: null,
      });
    }

    const user = await USER.findOne({ email });
    // const user = {
    //   _id: 5,
    //   name: "jovan",
    //   email: "jovanraafat@gmail.com",
    //   role: "user",
    //   password: "12345678"
    // }

    if (!user) {
      return res.status(401).json({
        status: 401,
        message: "Invalid email or password",
        data: null,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    // const isMatch = password === user.password

    if (!isMatch) {
      return res.status(401).json({
        status: 401,
        message: "Invalid email or password",
        data: null,
      });
    }
    const secret = process.env.secret_key;

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      secret,
    );

    return res.status(200).json({
      status: 200,
      message: "Login successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token,
      },
    });
  } catch (e) {
    next(e);
  }
};

module.exports = login;
