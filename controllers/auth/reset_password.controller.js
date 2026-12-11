
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const USER = require("../../models/user/user.model.js");
const ResetCode = require("../../models/reset_code/reser_code.model.js");

const reset_password = async (req, res, next) => {
  let session;

  try {
    const { email, code, password } = req.body || {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof code !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        status: 400,
        message: "Email, verification code and password are required",
        data: null,
      });
    }

    if (!/^\d{6}$/.test(code.trim())) {
      return res.status(400).json({
        status: 400,
        message: "Verification code must contain 6 digits",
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

    const invalidCode = () =>
      res.status(400).json({
        status: 400,
        message: "Invalid or expired verification code",
        data: null,
      });

    const user = await USER.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return invalidCode();
    }

    const resetRecord = await ResetCode.findOneAndUpdate(
      {
        user: user._id,
        attempts: { $lt: 5 },
        createdAt: {
          $gt: new Date(Date.now() - 10 * 60 * 1000),
        },
      },
      {
        $inc: { attempts: 1 },
      },
      { new: true }
    );

    if (!resetRecord) {
      return invalidCode();
    }

    const isCodeValid = await bcrypt.compare(
      code.trim(),
      resetRecord.code
    );

    if (!isCodeValid) {
      return invalidCode();
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    session = await mongoose.startSession();

    let passwordUpdated = false;

    await session.withTransaction(async () => {
      passwordUpdated = false;

      const consumedCode = await ResetCode.findOneAndDelete(
        {
          _id: resetRecord._id,
          user: user._id,
          code: resetRecord.code,
          createdAt: {
            $gt: new Date(Date.now() - 10 * 60 * 1000),
          },
        },
        { session }
      );

      if (!consumedCode) {
        return;
      }

      const result = await USER.updateOne(
        { _id: user._id },
        { $set: { password: hashedPassword } },
        { session }
      );

      if (result.matchedCount !== 1) {
        throw new Error("User no longer exists");
      }

      passwordUpdated = true;
    });

    if (!passwordUpdated) {
      return invalidCode();
    }

    return res.status(200).json({
      status: 200,
      message: "Password reset successfully",
      data: null,
    });

  } catch (error) {
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = reset_password;
