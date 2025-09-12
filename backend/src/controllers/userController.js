const User = require("../models/userModel");
const { status } = require("http-status");
const createSecretToken = require("../middlewares/secretToken");
const bcrypt = require("bcryptjs");
module.exports.signup = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(404).json({
      message: "Fill all the fields",
      success: false,
    });
  }
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(status.FOUND).json({
        message: "User already exists!",
        success: false,
      });
    }
    const newUser = new User({ username, email, password });
    await newUser.save();
    const token = createSecretToken(newUser._id);
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 3 * 24 * 60 * 60 * 1000,
    });
    return res.status(status.CREATED).json({
      message: "User sign Up successful!",
      success: true,
    });
  } catch (e) {
    console.log(e);
    return res.status(400).json({
      message: "something went Wrong! Try again",
      success: false,
    });
  }
};
module.exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(404).json({
      message: "Fill all the fields!",
      success: false,
    });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "user doesnot exist!",
        success: false,
      });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({
        message: "Wrong Password!",
        success: false,
      });
    }
    const token = createSecretToken(user._id);
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 3 * 24 * 60 * 60 * 1000,
    });
    return res.status(201).json({
      message: "Login Successful",
      success: true,
    });
  } catch (e) {
    return res.status(401).json({
      message: "something went wrong!",
      success: false,
    });
  }
};
module.exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.json({ message: "user not found!", user, success: false });
    }
    return res.json({
      success: true,
      user,
    });
  } catch (e) {
    return res.status(404).json({
      message: "something went wrong!",
      success: false,
    });
  }
};
module.exports.logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  });
};
