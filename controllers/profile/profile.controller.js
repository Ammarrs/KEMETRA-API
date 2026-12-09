const getProfile = async (req, res, next) => {
  try {
    const userId = req.user_info.id;

    return res.status(200).json({
      status: 200,
      message: "Profile retrieved successfully",
      data: {
        id: userId,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
};