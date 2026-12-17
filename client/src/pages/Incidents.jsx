
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react";
import { getIncidents } from "../api/incidents";
import { useAuth } from "../context/AuthContext";

const Incidents = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState(
    location.state?.message || ""
  );

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const isEmployee = user?.role === "viewer";
  const canCreate = ["admin", "engineer", "viewer"].includes(user?.role);

  const fetchIncidents = async (targetPage = page, searchQuery = appliedSearch) => {
    try {
      setLoading(true);
      setError("");

      const params = { page: targetPage, limit: 10 };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (status) params.status = status;
      if (severity) params.severity = severity;

      const response = await getIncidents(params);
      setIncidents(response.incidents || []);
      setPages(response.pages || 1);
      setTotal(response.total || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load incidents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadIncidents = async () => {
      try {
        const params = { page, limit: 10 };
        if (appliedSearch.trim()) params.search = appliedSearch.trim();
        if (status) params.status = status;
        if (severity) params.severity = severity;

        const response = await getIncidents(params);
        if (!ignore) {
          setIncidents(response.incidents || []);
          setPages(response.pages || 1);
          setTotal(response.total || 0);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message || "Unable to load incidents."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadIncidents();

    return () => {
      ignore = true;
    };
  }, [page, appliedSearch, status, severity]);

  useEffect(() => {
    if (location.state?.message) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [successMessage]);

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedSearch(search);
  };

  return (
    <div className="dashboard-page">
      {successMessage && (
        <div className="success-message" role="status">
          <CheckCircle size={19} />
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="page-header">
        <div>
          <h1>{isEmployee ? "My Incidents" : "Incidents"}</h1>
          <p>
            {isEmployee
              ? "View and track the issues you have reported."
              : "Track, investigate and resolve infrastructure incidents."}
          </p>
        </div>

        {canCreate && (
          <Link to="/incidents/new" className="primary-link">
            <Plus size={18} />
            {isEmployee ? "Report an Issue" : "Create Incident"}
          </Link>
        )}
      </div>

      <section className="content-card">
        <form className="filter-bar" onSubmit={handleSearch}>
          <div className="search-input">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search incidents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={severity}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setSeverity(e.target.value);
            }}
          >
            <option value="">All severities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>

          <button type="submit" className="secondary-button">
            <Search size={16} /> Search
          </button>

          <button
            type="button"
            className="icon-button"
            onClick={() => fetchIncidents(page, appliedSearch)}
            aria-label="Refresh incidents"
          >
            <RefreshCw size={17} />
          </button>
        </form>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="page-loading">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="empty-state">
            <AlertCircle size={32} />
            <h3>
              {isEmployee
                ? "You haven't reported any issues yet"
                : "No incidents found"}
            </h3>
            <p>
              {isEmployee
                ? "Report an issue to notify the IT team."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Severity</th>
                  <th>Status</th>
                  {!isEmployee && <th>Reporter</th>}
                  <th>Assignee</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {incidents.map((incident) => (
                  <tr key={incident._id}>
                    <td>
                      <strong>{incident.title}</strong>
                      <p className="table-description">
                        {incident.description}
                      </p>
                    </td>

                    <td>
                      <span className={`severity ${incident.severity}`}>
                        {incident.severity}
                      </span>
                    </td>

                    <td>
                      <span className={`status ${incident.status}`}>
                        {incident.status}
                      </span>
                    </td>

                    {!isEmployee && (
                      <td>{incident.reporter?.name || "Unknown"}</td>
                    )}

                    <td>{incident.assignee?.name || "Unassigned"}</td>

                    <td>
                      {new Date(incident.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      <Link
                        to={`/incidents/${incident._id}`}
                        className="table-link"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pages > 1 && (
          <div className="pagination-bar">
            <span>
              Page {page} of {pages} ({total} total)
            </span>

            <div className="pagination-controls">
              <button
                type="button"
                className="secondary-button"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.max(1, p - 1));
                }}
              >
                Previous
              </button>

              <button
                type="button"
                className="secondary-button"
                disabled={page >= pages}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.min(pages, p + 1));
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Incidents;
