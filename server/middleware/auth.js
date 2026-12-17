import jwt from "jsonwebtoken";
import User from "../models/User.js";

// REQUIREMENT: Section C — Check the JWT sent in the Authorization header.
export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";

    if (!token) {
      return res.status(401).json({ statusCode: 401, message: "401: Please log in first." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ statusCode: 401, message: "401: Account not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ statusCode: 401, message: "401: Invalid or expired token." });
  }
}

// REQUIREMENT: Section C — Only admins can use admin-only routes.
export function adminOnly(req, res, next) {
  if (req.user && req.user.role === "admin") return next();
  return res.status(403).json({ statusCode: 403, message: "403: Admin access is required." });
}
