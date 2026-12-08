const cloudinary = require("cloudinary").v2;
require("dotenv").config();

const cloudinary_name = process.env.CLOUDINARY_CLOUD_NAME;
const cloudinary_api = process.env.CLOUDINARY_API_KEY;
const cloudinary_secret = process.env.CLOUDINARY_API_SECRET;

cloudinary.config({
  api_key: cloudinary_api,
  cloud_name: cloudinary_name,
  api_secret: cloudinary_secret,
});

module.exports = cloudinary;
