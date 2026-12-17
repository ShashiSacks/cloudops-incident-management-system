
const express = require("express");

const {
  register,
  login,
  logout,
  me,
  getEngineers,
  getUsers,
  createEngineer,
  updateUser,
} = require("../controllers/authController");

const { protect, authorize } = require("../middleware/auth");
const { rateLimit } = require("express-rate-limit");
const {
  validate,
  registerSchema,
  loginSchema,
  createEngineerSchema,
  updateUserSchema,
} = require("../middleware/validate");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Public routes
router.post("/register", validate(registerSchema), register);
router.post("/login", loginLimiter, validate(loginSchema), login);

// Authenticated routes
router.post("/logout", protect, logout);
router.get("/me", protect, me);

// Admin-only routes
router.get("/engineers", protect, authorize("admin"), getEngineers);
router.get("/users", protect, authorize("admin"), getUsers);
router.post(
  "/engineers",
  protect,
  authorize("admin"),
  validate(createEngineerSchema),
  createEngineer
);
router.patch(
  "/users/:id",
  protect,
  authorize("admin"),
  validate(updateUserSchema),
  updateUser
);

module.exports = router;
