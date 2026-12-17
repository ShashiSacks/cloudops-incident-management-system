
const express = require("express");

const { getActivityLogs } = require("../controllers/activityLogController");
const { protect, authorize } = require("../middleware/auth");
const { validateQuery, activityLogQuerySchema } = require("../middleware/validate");

const router = express.Router();

// Only authenticated admins and engineers can view activity logs
router.get(
  "/",
  protect,
  authorize("admin", "engineer"),
  validateQuery(activityLogQuerySchema),
  getActivityLogs
);

module.exports = router;
