const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

module.exports.verifyUser = async (req, res, next) => {
  const token = req.cookies.cookie;
  if (!token) {
    return res.status(401).json({
      message: "authentication failed!",
      success: false,
    });
  }
  jwt.verify(token, process.env.TOKEN_KEY, async (err, data) => {
    if (err) {
      return res.status(401).json({
        message: "Invalid Token!",
        success: false,
      });
    }
    try {
      const user = await User.findById(data.id);
      if (!user) {
        return res
          .status(404)
          .json({ message: "User not found!", success: false });
      }
      req.userId = user._id;
      req.user = user;
      next();
    } catch (e) {
      return res.status(500).json({
        message: "something went wrong!",
      });
    }
  });
};
