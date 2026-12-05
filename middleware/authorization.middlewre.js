const authorization = (...roles) => {
  return (req, res, next) => {
    if (!req.user_info) {
      return res.status(401).json({
        status: 401,
        message: "Authentication required",
        data: null,
      });
    }
    if (!roles.includes(req.user_info.role)) {
      return res.status(403).json({
        status: 403,
        message: "You are not authorized to access this resource",
        data: null
      });
    }
    next();
  }
}
module.exports = authorization;