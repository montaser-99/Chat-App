import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const auth = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;
    if (!token) return res.status(401).json({ success: false, message: "Access token missing. Please login." });

    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ success: false, message: "User not found." });

    req.user = user;
    next();
  } catch (err) {
    console.log("[Auth] Error:", err.message);
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
};
