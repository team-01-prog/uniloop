import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

dotenv.config();

// REQUIREMENT: Section C — create one admin account with a bcrypt-hashed password.
// Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before running npm run seed:admin.
async function seedAdmin() {
  if (!process.env.MONGO_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error("Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

  await User.findOneAndUpdate(
    { email },
    {
      name: process.env.ADMIN_NAME || "UniCircle Admin",
      email,
      password,
      role: "admin"
    },
    { upsert: true, new: true, runValidators: true }
  );

  console.log(`Admin account ready: ${email}`);
  await mongoose.disconnect();
}

seedAdmin().catch(async error => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
