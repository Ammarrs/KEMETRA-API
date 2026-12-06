const multer = require("multer");

const storage = multer.memoryStorage();

const fileFilter = (req, file, next) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png"];
  // console.log(file)
  if (allowed.includes(file.mimetype)) {
    return next(null, true);
  }
  return next(new Error("not allowed file extensions!"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
});

module.exports = upload;
