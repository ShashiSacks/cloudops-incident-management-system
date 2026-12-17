
const mongoose = require("mongoose");
const Incident = require("../models/Incident");
const ActivityLog = require("../models/ActivityLog");
const User = require("../models/User");

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id) &&
  /^[0-9a-fA-F]{24}$/.test(id);

const isEmployee = (user) => user?.role === "viewer";

const isEngineer = (user) => user?.role === "engineer";

const isAdmin = (user) => user?.role === "admin";

// Validate that an assignee is an active engineer.
const validateEngineer = async (assigneeId) => {
  if (!assigneeId) return { valid: true };

  if (!isValidObjectId(assigneeId)) {
    return { valid: false, message: "Invalid engineer ID." };
  }

  const engineer = await User.findOne({
    _id: assigneeId,
    role: "engineer",
    isActive: true,
  });

  if (!engineer) {
    return {
      valid: false,
      message: "Assignee must be an active engineer.",
    };
  }

  return { valid: true };
};

// GET INCIDENTS
const getIncidents = async (req, res) => {
  try {
    const {
      status,
      severity,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    // Employees see only incidents they reported.
    if (isEmployee(req.user)) {
      filter.reporter = req.user._id;
    }

    // Engineers see only incidents assigned to them.
    if (isEngineer(req.user)) {
      filter.assignee = req.user._id;
    }

    if (status) filter.status = status;
    if (severity) filter.severity = severity;

    if (search?.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .populate("reporter", "name email")
        .populate("assignee", "name email")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize),

      Incident.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: incidents.length,
      total,
      page: currentPage,
      pages: Math.ceil(total / pageSize),
      incidents,
    });
  } catch (error) {
    console.error("Get incidents error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incidents.",
    });
  }
};

// GET SINGLE INCIDENT
const getIncident = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID.",
      });
    }

    const incident = await Incident.findById(id)
      .populate("reporter", "name email")
      .populate("assignee", "name email");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found.",
      });
    }

    // Employees can only view their own reports.
    if (
      isEmployee(req.user) &&
      String(incident.reporter?._id || incident.reporter) !==
        String(req.user._id)
    ) {
      return res.status(404).json({
        success: false,
        message: "Incident not found.",
      });
    }

    // Engineers can only view incidents assigned to them.
    if (
      isEngineer(req.user) &&
      String(incident.assignee?._id || incident.assignee) !==
        String(req.user._id)
    ) {
      return res.status(404).json({
        success: false,
        message: "Incident not found.",
      });
    }

    return res.status(200).json({
      success: true,
      incident,
    });
  } catch (error) {
    console.error("Get incident error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incident.",
    });
  }
};

// CREATE INCIDENT
const createIncident = async (req, res) => {
  try {
    const { title, description, severity, assignee } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required.",
      });
    }

    // Only admins can assign engineers.
    if (!isAdmin(req.user) && assignee) {
      return res.status(403).json({
        success: false,
        message: "Only admins can assign engineers.",
      });
    }

    if (isAdmin(req.user) && assignee) {
      const validation = await validateEngineer(assignee);

      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
        });
      }
    }

    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      severity: severity || "medium",
      reporter: req.user._id,
      assignee: isAdmin(req.user) ? assignee || null : null,
    });

    await ActivityLog.create({
      action: "INCIDENT_CREATED",
      entityId: incident._id,
      performedBy: req.user._id,
      details: { title: incident.title },
    });

    const populatedIncident = await Incident.findById(incident._id)
      .populate("reporter", "name email")
      .populate("assignee", "name email");

    return res.status(201).json({
      success: true,
      message: "Incident created successfully.",
      incident: populatedIncident,
    });
  } catch (error) {
    console.error("Create incident error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create incident.",
    });
  }
};

// UPDATE INCIDENT
const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID.",
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found.",
      });
    }

    // Engineers can only update incidents assigned to them.
    if (
      isEngineer(req.user) &&
      String(incident.assignee || "") !== String(req.user._id)
    ) {
      return res.status(404).json({
        success: false,
        message: "Incident not found.",
      });
    }

    // Engineers can update only status and resolution notes.
    const allowedFields = isAdmin(req.user)
      ? ["title", "description", "severity", "status", "resolutionNotes"]
      : ["status", "resolutionNotes"];

    const changes = {};

    for (const field of allowedFields) {
      if (req.body[field] === undefined) continue;

      const oldValue = incident[field] ?? "";
      const newValue = req.body[field];

      if (String(oldValue) !== String(newValue)) {
        changes[field] = {
          from: oldValue,
          to: newValue,
        };

        incident[field] = newValue;
      }
    }

    // Only admins can assign or reassign engineers.
    if (req.body.assignee !== undefined) {
      if (!isAdmin(req.user)) {
        return res.status(403).json({
          success: false,
          message: "Only admins can assign engineers.",
        });
      }

      const newAssignee = req.body.assignee || null;

      if (newAssignee) {
        const validation = await validateEngineer(newAssignee);

        if (!validation.valid) {
          return res.status(400).json({
            success: false,
            message: validation.message,
          });
        }
      }

      const oldAssignee = incident.assignee
        ? String(incident.assignee)
        : null;

      if (oldAssignee !== newAssignee) {
        changes.assignee = {
          from: oldAssignee,
          to: newAssignee,
        };

        incident.assignee = newAssignee;
      }
    }

    if (Object.keys(changes).length === 0) {
      return res.status(200).json({
        success: true,
        message: "No changes detected.",
        incident,
      });
    }

    await incident.save();

    let action = "INCIDENT_UPDATED";

    if (changes.assignee) {
      action = "INCIDENT_ASSIGNED";
    } else if (changes.status) {
      action =
        changes.status.to === "resolved"
          ? "INCIDENT_RESOLVED"
          : "STATUS_CHANGED";
    }

    await ActivityLog.create({
      action,
      entityId: incident._id,
      performedBy: req.user._id,
      details: changes,
    });

    const updatedIncident = await Incident.findById(incident._id)
      .populate("reporter", "name email")
      .populate("assignee", "name email");

    return res.status(200).json({
      success: true,
      message: "Incident updated successfully.",
      incident: updatedIncident,
    });
  } catch (error) {
    console.error("Update incident error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update incident.",
    });
  }
};

// DELETE INCIDENT
const deleteIncident = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID.",
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found.",
      });
    }

    await incident.deleteOne();

    try {
      await ActivityLog.create({
        action: "INCIDENT_DELETED",
        entityId: incident._id,
        performedBy: req.user._id,
        details: { title: incident.title },
      });
    } catch (logError) {
      console.error("Unable to record incident deletion:", logError);
    }

    return res.status(200).json({
      success: true,
      message: "Incident deleted successfully.",
    });
  } catch (error) {
    console.error("Delete incident error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete incident.",
    });
  }
};

module.exports = {
  getIncidents,
  getIncident,
  createIncident,
  updateIncident,
  deleteIncident,
};
