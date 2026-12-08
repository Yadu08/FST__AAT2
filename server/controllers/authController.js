import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler, httpError } from "../middleware/error.js";

function sign(user) {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw httpError(400, "Name, email and password are required");
  if (String(password).length < 8) throw httpError(400, "Password must be at least 8 characters");

  const exists = await User.findOne({ email: String(email).toLowerCase() });
  if (exists) throw httpError(409, "That email is already registered");

  // The first account created on an empty install administers it.
  const role = (await User.countDocuments()) === 0 ? "admin" : "staff";
  const user = await User.create({
    name,
    email: String(email).toLowerCase(),
    passwordHash: await bcrypt.hash(String(password), 10),
    role,
  });
  res.status(201).json({ token: sign(user), user: { name: user.name, email: user.email, role: user.role } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || "").toLowerCase() });
  // One message for both cases so the response cannot be used to enumerate accounts.
  if (!user || !(await bcrypt.compare(String(password || ""), user.passwordHash))) {
    throw httpError(401, "Those details do not match a LinkNest account");
  }
  res.json({ token: sign(user), user: { name: user.name, email: user.email, role: user.role } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ name: req.user.name, email: req.user.email, role: req.user.role });
});
