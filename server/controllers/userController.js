import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { cloudinary } from "../utils/cloudinaryUpload.js";
import { generateAccessToken } from "../utils/generateAccessToken.js";
import { generateRefreshToken } from "../utils/generateRefreshToken.js";
import jwt from "jsonwebtoken";

/**
 * Register a new user
 */
export const Register = async (req, res) => {
  try {
    const { fullName, email, password, bio } = req.body;
    if (!fullName || !email || !password)
      return res.status(400).json({ success: false, message: "Please provide all required fields" });

    const existingUser = await User.checkEmail(email);
    if (existingUser) return res.status(400).json({ success: false, message: "Email already exists" });

    const newUser = new User({ fullName, email, password, bio });
    await newUser.save();

    return res.status(201).json({ success: true, message: "Registered successfully" });
  } catch (err) {
    console.error("Register error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * Login user
 */
export const Login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.checkEmail(email);
    if (!user) return res.status(400).json({ success: false, message: "Email or password incorrect" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ success: false, message: "Email or password incorrect" });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    // Cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,  
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,  
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({ success: true, message: "Login successful", data: { user, accessToken } });
  } catch (err) {
    console.error("[Login] Error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * Refresh access token
 */
export const Refresh = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.sendStatus(401); 

  jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, async (err, decoded) => {
    if (err) return res.sendStatus(403);

    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== token) return res.sendStatus(403);

    const newAccessToken = generateAccessToken(user._id);

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    return res.json({ success: true, accessToken: newAccessToken });
  });
};

/**
 * Logout
 */
export const Logout = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    const user = await User.findOne({ refreshToken: token });
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
  }

  res.clearCookie("refreshToken", { httpOnly: true, sameSite: "lax", secure: false });
  res.clearCookie("accessToken", { httpOnly: true, sameSite: "lax", secure: false });

  return res.json({ success: true, message: "Logged out" });
};

/**
 * Update user profile
 */
export const UpdateUser = async (req, res) => {
  try {
    const { fullName, avatar, bio } = req.body;
    const userId = req.user._id;
    let avatarUrl;

    if (avatar) {
      const uploaded = await cloudinary.uploader.upload(avatar);
      avatarUrl = uploaded.secure_url;
    }

    const updateData = {
      ...(fullName && { fullName }),
      ...(bio && { bio }),
      ...(avatar && { avatar: avatarUrl }),
    };

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true }).select("-password");
    if (!updatedUser) return res.status(404).json({ success: false, message: "User not found" });

    return res.status(200).json({ success: true, message: "User updated successfully", data: { updatedUser } });
  } catch (err) {
    console.error("UpdateUser error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * Block / Unblock
 */
export const blockUser = async (req, res) => {
  try {
    const currentUserId = req.user._id.toString();
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ success: false, message: "User ID is required" });
    if (currentUserId === userId) return res.status(400).json({ success: false, message: "Cannot block yourself" });

    const currentUser = await User.findById(currentUserId);
    if (!currentUser) return res.status(404).json({ success: false, message: "User not found" });

    const blockedUsers = currentUser.blockedUsers.map(id => id.toString());
    if (!blockedUsers.includes(userId)) {
      currentUser.blockedUsers.push(userId);
      await currentUser.save();
      return res.json({ success: true, message: "User blocked" });
    } else {
      currentUser.blockedUsers = currentUser.blockedUsers.filter(id => id.toString() !== userId);
      await currentUser.save();
      return res.json({ success: true, message: "User unblocked" });
    }
  } catch (err) {
    console.error("blockUser error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
