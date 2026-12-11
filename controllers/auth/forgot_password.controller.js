// const USER = require("../../models/user.model");
const { randomInt } = require("crypto");
const bcrypt = require("bcryptjs")
const reset_code = require("../../models/reset_code/reser_code.model.js")
const sendEmail = require("../../services/email/send_email.service.js")
const forgot_password = async (req, res, next) => {

  try {
    const { email } = req.body;
    if (!email || !email.trim()) {
      return res.status(400).json({
        status: 400,
        message: "Email is required",
        data: null,
      });
    }
    // const user = await USER.findOne({ email });
    const user = {
      _id: 5,
      name: "jovan",
      email: "jovanraafat10@gmail.com",
      role: "user",
      password: "12345678"
    }

    if (!user) {
      return res.status(401).json({
        status: 401,
        message: "Invalid email",
        data: null,
      });
    }
    const code = String(randomInt(0, 1000000)).padStart(6, "0");
    console.log(code);

    await sendEmail({
      to: user.email,
      subject: "KEMETRA - Password Reset Code",

      text: `
Hello ${user.name || "User"},

We received a request to reset your KEMETRA password.

Your verification code is: ((((   ${code}   ))))

This code expires in 10 minutes.

If you did not request this code, please ignore this email.

KEMETRA Team
`,
    });


    const hashed_code = await bcrypt.hash(code, 10);

    await reset_code.create({
      user: user._id,
      code: hashed_code,
    });

    return res.status(200).json({
      status: 200,
      message: "If the account exists, a verification code has been sent.",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = forgot_password;