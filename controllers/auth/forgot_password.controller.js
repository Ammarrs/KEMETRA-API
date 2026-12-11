
const { randomInt } = require("crypto");
const bcrypt = require("bcryptjs");

const USER = require("../../models/user/user.model.js");
const ResetCode = require("../../models/reset_code/reser_code.model.js");
const sendEmail = require("../../services/email/send_email.service.js");

const forgot_password = async (req, res, next) => {
  try {
    const { email } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        status: 400,
        message: "Email is required",
        data: null,
      });
    }

    const user = await USER.findOne({
      email: email.trim().toLowerCase(),
    });

    // Do not reveal whether an email is registered.
    if (!user) {
      return res.status(200).json({
        status: 200,
        message: "If the account exists, a verification code has been sent.",
        data: null,
      });
    }

    // Generate a 6-digit verification code.
    const code = String(randomInt(0, 1000000)).padStart(6, "0");

    // Hash the code before storing it.
    const hashed_code = await bcrypt.hash(code, 10);

    // Save or replace the user's previous reset code.
    const resetRecord = await ResetCode.findOneAndUpdate(
      { user: user._id },
      {
        $set: {
          code: hashed_code,
          attempts: 0,
          createdAt: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    try {
      await sendEmail({
        to: user.email,
        subject: "KEMETRA - Password Reset Code",
        text: `
Hello ${user.name || "User"},

We received a request to reset your KEMETRA password.

Your verification code is: ${code}

This code expires in 10 minutes.

If you did not request this code, please ignore this email.

KEMETRA Team
`,
      });
    } catch (emailError) {
      await ResetCode.deleteOne({ _id: resetRecord._id });
      throw emailError;
    }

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
