
const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "INCIDENT_CREATED",
        "INCIDENT_UPDATED",
        "INCIDENT_ASSIGNED",
        "STATUS_CHANGED",
        "INCIDENT_RESOLVED",
        "INCIDENT_DELETED",
      ],
    },

    entityType: {
      type: String,
      enum: ["Incident"],
      default: "Incident",
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Incident",
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

module.exports = ActivityLog;
