const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// =========================
// Generate JWT
// =========================

const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );
};

// =========================
// Register
// =========================

const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return next(
      new AppError(
        "Name, email and password are required",
        400
      )
    );
  }

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    return next(
      new AppError(
        "Email is already registered",
        409
      )
    );
  }

  // Normal registration creates attendee only.
  // Password hashing is handled by the User model.
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: "attendee",
  });

  const token = generateToken(user);

  return res.status(201).json({
    status: "success",
    token,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// =========================
// Login
// =========================

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(
      new AppError(
        "Email and password are required",
        400
      )
    );
  }

  const normalizedEmail = email.toLowerCase().trim();

  // password has select:false in User model
  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+password");

  // Keep the error generic for security
  if (!user) {
    return next(
      new AppError(
        "Invalid email or password",
        401
      )
    );
  }

  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordCorrect) {
    return next(
      new AppError(
        "Invalid email or password",
        401
      )
    );
  }

  const token = generateToken(user);

  return res.status(200).json({
    status: "success",
    token,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

module.exports = {
  register,
  login,
};