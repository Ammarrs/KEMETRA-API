
const USER = require("../../models/user/user.model.js");
require("dotenv").config();

const login = async (req, res, next) => {
  try {

    const { id, role } = req.user_info;


    const user = await USER.findOne({ _id: id });
    // const user = {
    //   _id: 5,
    //   name: "jovan",
    //   email: "jovanraafat@gmail.com",
    //   role: "user",
    //   password: "12345678"
    // }
    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "User fetched successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (e) {
    next(e)
  }
};

module.exports = login;
