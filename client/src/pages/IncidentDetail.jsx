
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Trash2,
  UserRound,
  AlertCircle,
  CalendarDays,
  Clock,
  ShieldCheck,
} from "lucide-react";

import {
  getIncident,
  updateIncident,
  deleteIncident,
} from "../api/incidents";

import { getEngineers } from "../api/auth";
import { useAuth } from "../context/AuthContext";

const IncidentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [incident, setIncident] = useState(null);
  const [engineers, setEngineers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingEngineers, setLoadingEngineers] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    status: "",
    severity: "",
    resolutionNotes: "",
    assignee: "",
  });

  const isAdmin = user?.role === "admin";
  const isEngineer = user?.role === "engineer";
  const canEdit = isAdmin || isEngineer;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getIncident(id);
        const data = response.incident;

        setIncident(data);

        setFormData({
          status: data.status,
          severity: data.severity,
          resolutionNotes: data.resolutionNotes || "",
          assignee: data.assignee?._id || "",
        });

        if (isAdmin) {
          setLoadingEngineers(true);

          try {
            const engineerResponse = await getEngineers();
            setEngineers(engineerResponse.engineers || []);
          } catch (err) {
            setError(
              err.response?.data?.message ||
                "Unable to load engineers."
            );
          } finally {
            setLoadingEngineers(false);
          }
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load incident."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, isAdmin]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setError("");
    setSaving(true);

    try {
      const updateData = {
        status: formData.status,
        resolutionNotes: formData.resolutionNotes.trim(),
      };

      if (isAdmin) {
        updateData.severity = formData.severity;
        updateData.assignee = formData.assignee || null;
      }

      await updateIncident(id, updateData);

      navigate("/incidents", {
        state: {
          message: "Incident updated successfully.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update incident."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this incident?"
    );

    if (!confirmed) return;

    setError("");
    setDeleting(true);

    try {
      await deleteIncident(id);

      navigate("/incidents", {
        state: {
          message: "Incident deleted successfully.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete incident."
      );
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="page-loading">Loading incident...</div>;
  }

  if (!incident) {
    return (
      <div className="dashboard-page">
        <div className="error-message">
          {error || "Incident not found."}
        </div>

        <Link to="/incidents" className="back-link">
          <ArrowLeft size={16} />
          Back to incidents
        </Link>
      </div>
    );
  }

  return (
    <div className="dashboard-page incident-detail-page">
      <div className="page-header incident-detail-header">
        <div>
          <Link to="/incidents" className="back-link">
            <ArrowLeft size={16} />
            Back to incidents
          </Link>

          <div className="incident-title-row">
            <h1>{incident.title}</h1>
            <span className={`status ${incident.status}`}>
              {incident.status}
            </span>
          </div>

          <p>Incident ID: {incident._id}</p>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="detail-grid incident-detail-grid">
        {/* INCIDENT INFORMATION */}
        <section className="content-card incident-info-card">
          <div className="incident-card-heading">
            <div className="incident-heading-icon">
              <ShieldCheck size={19} />
            </div>
            <div>
              <h2>Incident Information</h2>
              <p>Overview and incident metadata</p>
            </div>
          </div>

          <div className="detail-item">
            <span>Description</span>
            <p>{incident.description}</p>
          </div>

          <div className="detail-item">
            <span>Severity</span>
            <p>
              <span className={`severity ${incident.severity}`}>
                {incident.severity}
              </span>
            </p>
          </div>

          <div className="detail-item">
            <span>Reporter</span>
            <p>{incident.reporter?.name || "Unknown"}</p>
          </div>

          <div className="detail-item">
            <span>Assigned Engineer</span>
            <p className="assigned-engineer-value">
              <UserRound size={15} />
              {incident.assignee?.name || "Unassigned"}
            </p>
          </div>

          <div className="detail-item">
            <span>
              <CalendarDays size={13} />
              Created
            </span>
            <p>{new Date(incident.createdAt).toLocaleString()}</p>
          </div>

          <div className="detail-item">
            <span>
              <Clock size={13} />
              Last Updated
            </span>
            <p>{new Date(incident.updatedAt).toLocaleString()}</p>
          </div>

          {incident.resolutionNotes && (
            <div className="detail-item resolution-detail">
              <span>Resolution Notes</span>
              <p>{incident.resolutionNotes}</p>
            </div>
          )}
        </section>

        {/* MANAGEMENT PANEL */}
        {canEdit && (
          <section className="content-card incident-manage-card">
            <div className="incident-card-heading">
              <div className="incident-heading-icon">
                <RefreshCw size={19} />
              </div>
              <div>
                <h2>
                  {isAdmin ? "Manage Incident" : "Update Incident"}
                </h2>
                <p>
                  {isAdmin
                    ? "Assign and manage incident progress"
                    : "Update the progress of your assigned incident"}
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdate}>
              {/* ENGINEER ASSIGNMENT - ADMIN ONLY */}
              {isAdmin && (
                <div className="incident-form-group">
                  <label htmlFor="assignee">
                    <UserRound size={15} />
                    Assign Engineer
                  </label>

                  <select
                    id="assignee"
                    name="assignee"
                    value={formData.assignee}
                    onChange={handleChange}
                    disabled={loadingEngineers || saving || deleting}
                  >
                    <option value="">Unassigned</option>

                    {engineers.map((engineer) => (
                      <option
                        key={engineer._id}
                        value={engineer._id}
                      >
                        {engineer.name} ({engineer.email})
                      </option>
                    ))}
                  </select>

                  <p className="field-hint">
                    Select an active engineer responsible for resolving
                    this incident.
                  </p>

                  {loadingEngineers && (
                    <p className="field-hint">
                      Loading available engineers...
                    </p>
                  )}
                </div>
              )}

              {/* STATUS */}
              <div className="incident-form-group">
                <label htmlFor="status">Incident Status</label>

                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={saving || deleting}
                >
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              {/* SEVERITY - ADMIN ONLY */}
              {isAdmin && (
                <div className="incident-form-group">
                  <label htmlFor="severity">Severity Level</label>

                  <select
                    id="severity"
                    name="severity"
                    value={formData.severity}
                    onChange={handleChange}
                    disabled={saving || deleting}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              )}

              {/* RESOLUTION NOTES */}
              <div className="incident-form-group">
                <label htmlFor="resolutionNotes">
                  Resolution Notes
                </label>

                <textarea
                  id="resolutionNotes"
                  name="resolutionNotes"
                  rows={5}
                  maxLength={2000}
                  placeholder="Describe the investigation, actions taken, and resolution..."
                  value={formData.resolutionNotes}
                  onChange={handleChange}
                  disabled={saving || deleting}
                />

                <p className="field-hint">
                  Maximum 2000 characters.
                </p>
              </div>

              <button
                type="submit"
                className="incident-save-button"
                disabled={saving || deleting || loadingEngineers}
              >
                <RefreshCw size={16} />
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </form>

            {/* DELETE - ADMIN ONLY */}
            {isAdmin && (
              <div className="incident-delete-section">
                <div>
                  <strong>Delete this incident</strong>
                  <p>This action cannot be undone.</p>
                </div>

                <button
                  type="button"
                  className="danger-button"
                  onClick={handleDelete}
                  disabled={saving || deleting}
                >
                  <Trash2 size={16} />
                  {deleting ? "Deleting..." : "Delete Incident"}
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default IncidentDetail;
