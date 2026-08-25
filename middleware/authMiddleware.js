const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

// =========================
// Authentication Middleware
// =========================

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check Authorization header
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(
      new AppError(
        "You must be logged in to access this route",
        401
      )
    );
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return next(
      new AppError(
        "You must be logged in to access this route",
        401
      )
    );
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Attach authenticated user information
    req.user = decoded;

    next();
  } catch (error) {
    return next(
      new AppError(
        "Invalid or expired token",
        401
      )
    );
  }
};

// =========================
// Role Authorization Middleware
// =========================

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new AppError(
          "You must be logged in to access this route",
          401
        )
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          "You do not have permission to perform this action",
          403
        )
      );
    }

    next();
  };
};

module.exports = {
  requireAuth,
  requireRole,
};