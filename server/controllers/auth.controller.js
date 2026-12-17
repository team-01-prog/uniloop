import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

function makeToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// REQUIREMENT: Section C — Register users and hash passwords with bcrypt.
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ statusCode: 400, message: "400: Name, email and password are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ statusCode: 400, message: "400: Password must contain at least 8 characters." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const exists = await User.findOne({ email: cleanEmail });
    if (exists) return res.status(409).json({ statusCode: 409, message: "409: This account already exists. Please log in." });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: "user"
    });

    const safeUser = { id: user._id, name: user.name, email: user.email, role: user.role };
    res.status(201).json({ token: makeToken(user._id), user: safeUser });
  } catch (error) {
    next(error);
  }
}

// REQUIREMENT: Section C — Login checks the bcrypt hash and returns a JWT.
// Password is selected only for checking and is never sent in the response.
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ statusCode: 400, message: "400: Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ statusCode: 401, message: "401: Wrong email or password." });
    }

    const safeUser = { id: user._id, name: user.name, email: user.email, role: user.role };
    res.status(200).json({ token: makeToken(user._id), user: safeUser });
  } catch (error) {
    next(error);
  }
}
