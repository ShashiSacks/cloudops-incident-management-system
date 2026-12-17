
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  Send,
} from "lucide-react";
import { createIncident } from "../api/incidents";
import { useAuth } from "../context/AuthContext";

const IncidentForm = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isEmployee = user?.role === "viewer";

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    severity: "medium",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim() || !formData.description.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    setLoading(true);

    try {
      await createIncident({
        title: formData.title.trim(),
        description: formData.description.trim(),
        severity: formData.severity,
      });

      navigate("/incidents", {
        state: {
          message: "Your incident has been reported successfully.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create incident."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <Link to="/incidents" className="back-link">
            <ArrowLeft size={16} />
            Back to incidents
          </Link>

          <h1>{isEmployee ? "Report an Issue" : "Create Incident"}</h1>

          <p>
            {isEmployee
              ? "Tell the IT team about the problem you're experiencing."
              : "Report a new infrastructure issue."}
          </p>
        </div>
      </div>

      <section className="content-card form-card">
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="title">Issue title</label>

          <input
            id="title"
            name="title"
            type="text"
            placeholder="Example: Laptop not connecting to Wi-Fi"
            value={formData.title}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label htmlFor="description">Describe the issue</label>

          <textarea
            id="description"
            name="description"
            placeholder="Explain what happened, when it started and how it affects your work..."
            value={formData.description}
            onChange={handleChange}
            rows={6}
            maxLength={2000}
            required
          />

          <label htmlFor="severity">Issue severity</label>

          <select
            id="severity"
            name="severity"
            value={formData.severity}
            onChange={handleChange}
            required
          >
            <option value="low">Low – Minor inconvenience</option>
            <option value="medium">Medium – Affects some work</option>
            <option value="high">High – Major work disruption</option>
            <option value="critical">Critical – Work completely blocked</option>
          </select>

          <div className="form-note">
            <AlertCircle size={16} />
            Your report will automatically be linked to your account.
            The IT team will review it and update its status.
          </div>

          <div className="form-actions">
            <Link to="/incidents" className="secondary-button">
              Cancel
            </Link>

            <button type="submit" disabled={loading}>
              <Send size={16} />
              {loading ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default IncidentForm;
