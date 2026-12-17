
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().trim().email().max(254).required(),
  password: Joi.string().min(8).max(128).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().max(254).required(),
  password: Joi.string().min(1).max(128).required(),
});

const createEngineerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().trim().email().max(254).required(),
  password: Joi.string().min(8).max(128).required(),
});

const updateUserSchema = Joi.object({
  role: Joi.string().valid("viewer", "engineer"),
  isActive: Joi.boolean(),
}).min(1);

const incidentQuerySchema = Joi.object({
  status: Joi.string().valid("open", "in-progress", "resolved", "closed"),
  severity: Joi.string().valid("low", "medium", "high", "critical"),
  search: Joi.string().trim().max(200).allow(""),
  page: Joi.number().integer().min(1).max(10000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

const activityLogQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(10000).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});

const createIncidentSchema = Joi.object({
  title: Joi.string().trim().min(3).max(150).required(),

  description: Joi.string().trim().min(5).max(2000).required(),

  severity: Joi.string()
    .valid("low", "medium", "high", "critical")
    .default("medium"),

  assignee: objectId.allow(null, ""),
});

const updateIncidentSchema = Joi.object({
  title: Joi.string().trim().min(3).max(150),

  description: Joi.string().trim().min(5).max(2000),

  severity: Joi.string().valid(
    "low",
    "medium",
    "high",
    "critical"
  ),

  status: Joi.string().valid(
    "open",
    "in-progress",
    "resolved",
    "closed"
  ),

  resolutionNotes: Joi.string().max(2000).allow(""),

  assignee: objectId.allow(null, ""),
}).min(1);

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map((detail) => detail.message),
      });
    }

    req.body = value;
    next();
  };
};

const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map((detail) => detail.message),
      });
    }

    req.query = value;
    next();
  };
};

module.exports = {
  validate,
  validateQuery,
  registerSchema,
  loginSchema,
  createEngineerSchema,
  updateUserSchema,
  incidentQuerySchema,
  activityLogQuerySchema,
  createIncidentSchema,
  updateIncidentSchema,
};
