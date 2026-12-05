const jwt = require("jsonwebtoken")

const authentcation = (req, res, next) => {

  try {
    const auth_header = req.headers.authorization || req.headers.Authorization;

    if (!auth_header || !auth_header.startsWith("Bearer ")) {
      return res.status(401).json({
        status: 401,
        message: "Authentication required",
        data: null,
      });
    }
    const token = auth_header.split(" ")[1];

    const data = jwt.verify(token, process.env.secret_key);

    req.user_info = data;

    next();

  } catch (e) {
    return res.status(401).json({
      status: 401,
      message: "Invalid or expired token",
      data: null,
    });
  }


}
module.exports = authentcation;