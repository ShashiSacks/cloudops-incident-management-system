
const express = require("express");
const router = express.Router();

const {
  getIncidents,
  getIncident,
  createIncident,
  updateIncident,
  deleteIncident,
} = require("../controllers/incidentController");

const { protect, authorize } = require("../middleware/auth");

const {
  validate,
  validateQuery,
  incidentQuerySchema,
  createIncidentSchema,
  updateIncidentSchema,
} = require("../middleware/validate");

// All incident routes require authentication.
router.use(protect);

// Employees see their own incidents.
// Admins and engineers can see all incidents.
router.get("/", validateQuery(incidentQuerySchema), getIncidents);
router.get("/:id", getIncident);

// All authenticated roles can report incidents.
router.post(
  "/",
  authorize("admin", "engineer", "viewer"),
  validate(createIncidentSchema),
  createIncident
);

// Only admins and engineers can update incidents.
router.put(
  "/:id",
  authorize("admin", "engineer"),
  validate(updateIncidentSchema),
  updateIncident
);

// Only admins can delete incidents.
router.delete(
  "/:id",
  authorize("admin"),
  deleteIncident
);

module.exports = router;
