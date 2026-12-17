
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Activity,
  RefreshCw,
  Plus,
  ArrowUpRight,
  ClipboardList,
  Server,
  ShieldCheck,
  TrendingUp,
  CalendarDays,
  ArrowRight,
} from "lucide-react";

import { getIncidents } from "../api/incidents";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const isEmployee = user?.role === "viewer";
  const isAdmin = user?.role === "admin";

  const fetchIncidents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getIncidents({ limit: 100 });
      setIncidents(response.incidents || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadIncidents = async () => {
      try {
        const response = await getIncidents({ limit: 100 });
        if (!ignore) {
          setIncidents(response.incidents || []);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard data. Please try again."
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
  }, []);

  const openCount = incidents.filter(
    (item) => item.status === "open"
  ).length;

  const progressCount = incidents.filter(
    (item) => item.status === "in-progress"
  ).length;

  const resolvedCount = incidents.filter(
    (item) =>
      item.status === "resolved" || item.status === "closed"
  ).length;

  const stats = [
    {
      title: isEmployee ? "My Reports" : "Total Incidents",
      value: incidents.length,
      icon: Activity,
      color: "blue",
      description: "All recorded incidents",
    },
    {
      title: isEmployee ? "Open Issues" : "Open Incidents",
      value: openCount,
      icon: AlertCircle,
      color: "red",
      description: "Awaiting action",
    },
    {
      title: "In Progress",
      value: progressCount,
      icon: Clock3,
      color: "orange",
      description: "Currently being handled",
    },
    {
      title: "Resolved",
      value: resolvedCount,
      icon: CheckCircle2,
      color: "green",
      description: "Completed incidents",
    },
  ];

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const greeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const getRoleLabel = () => {
    if (isAdmin) return "Administrator";
    if (user?.role === "engineer") return "Engineering workspace";
    return "Employee portal";
  };

  if (loading) {
    return (
      <div className="dashboard-page dashboard-loading">
        <div className="dashboard-loading-heading">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-subtitle" />
        </div>

        <div className="stats-grid">
          {[1, 2, 3, 4].map((item) => (
            <div className="stat-card skeleton-card" key={item}>
              <div className="skeleton skeleton-icon" />
              <div className="skeleton-content">
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-number" />
              </div>
            </div>
          ))}
        </div>

        <div className="content-card">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-table" />
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page cloudops-dashboard">
      <header className="dashboard-topbar">
        <div>
          <div className="dashboard-eyebrow">
            <span className="live-indicator" />
            {getRoleLabel()}
          </div>

          <h1>{isEmployee ? "My Dashboard" : "Overview"}</h1>

          <p>
            {isEmployee
              ? "Keep track of the issues you've reported and their progress."
              : "Your infrastructure operations at a glance."}
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh"
          onClick={() => fetchIncidents(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "spin-icon" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {error && (
        <div className="dashboard-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => fetchIncidents(true)}>
            Retry
          </button>
        </div>
      )}

      <section className={`dashboard-hero ${isEmployee ? "employee-hero" : ""}`}>
        <div className="dashboard-hero-content">
          <div className="hero-icon">
            {isEmployee ? (
              <ClipboardList size={23} />
            ) : (
              <ShieldCheck size={23} />
            )}
          </div>

          <div>
            <span className="hero-overline">
              {greeting()}
            </span>

            <h2>
              Welcome back, {user?.name?.split(" ")[0] || "there"}.
            </h2>

            <p>
              {isEmployee
                ? "Need technical assistance? Report an issue and follow its resolution here."
                : isAdmin
                  ? "Monitor incidents, coordinate your team, and keep operations running smoothly."
                  : "Review your assigned work and keep incidents moving towards resolution."}
            </p>
          </div>
        </div>

        <div className="dashboard-hero-actions">
          {isEmployee ? (
            <Link to="/incidents/new" className="dashboard-primary-action">
              <Plus size={18} />
              Report an issue
              <ArrowUpRight size={16} />
            </Link>
          ) : (
            <Link to="/incidents" className="dashboard-primary-action">
              <ClipboardList size={18} />
              Manage incidents
              <ArrowUpRight size={16} />
            </Link>
          )}
        </div>

        <div className="hero-decoration" />
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="section-overline">Performance</span>
            <h2>Incident summary</h2>
          </div>

          <span className="dashboard-date">
            <CalendarDays size={14} />
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        <div className="stats-grid dashboard-stats">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article className="stat-card dashboard-stat-card" key={stat.title}>
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>

                <div className="dashboard-stat-content">
                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                  <span>{stat.description}</span>
                </div>

                <div className={`stat-card-accent ${stat.color}`} />
              </article>
            );
          })}
        </div>
      </section>

      <section className="content-card dashboard-incidents-card">
        <div className="section-heading dashboard-table-heading">
          <div>
            <span className="section-overline">
              {isEmployee ? "Your activity" : "Latest activity"}
            </span>

            <h2>
              {isEmployee ? "My reported incidents" : "Recent incidents"}
            </h2>

            <p>
              {isEmployee
                ? "A quick look at the issues you've submitted."
                : "Recently reported infrastructure issues and their current status."}
            </p>
          </div>

          <Link to="/incidents" className="dashboard-view-all">
            View all incidents
            <ArrowRight size={16} />
          </Link>
        </div>

        {incidents.length === 0 ? (
          <div className="empty-state dashboard-empty-state">
            <div className="empty-state-icon">
              {isEmployee ? (
                <ClipboardList size={28} />
              ) : (
                <Server size={28} />
              )}
            </div>

            <h3>
              {isEmployee
                ? "Nothing reported yet"
                : "No incidents to display"}
            </h3>

            <p>
              {isEmployee
                ? "When you report an issue, you can track its progress here."
                : "New incidents will appear here as they are reported."}
            </p>

            {isEmployee && (
              <Link to="/incidents/new" className="dashboard-primary-action">
                <Plus size={17} />
                Report your first issue
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrapper dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Severity</th>
                  <th>Status</th>
                  {!isEmployee && <th>Reporter</th>}
                  <th>Created</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {incidents.slice(0, 5).map((incident) => (
                  <tr key={incident._id}>
                    <td>
                      <div className="dashboard-incident-title">
                        <span className="incident-row-indicator" />
                        <div>
                          <strong>{incident.title}</strong>
                          <p className="table-description">
                            {incident.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`severity ${incident.severity}`}>
                        {incident.severity}
                      </span>
                    </td>

                    <td>
                      <span className={`status ${incident.status}`}>
                        {incident.status === "in-progress"
                          ? "In Progress"
                          : incident.status}
                      </span>
                    </td>

                    {!isEmployee && (
                      <td>
                        {incident.reporter?.name || "Unknown"}
                      </td>
                    )}

                    <td className="dashboard-date-cell">
                      {formatDate(incident.createdAt)}
                    </td>

                    <td>
                      <Link
                        to={`/incidents/${incident._id}`}
                        className="dashboard-row-link"
                      >
                        View
                        <ArrowUpRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {incidents.length > 5 && (
          <div className="dashboard-table-footer">
            Showing 5 of {incidents.length} incidents
            <Link to="/incidents">
              Explore all <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </section>

      {!isEmployee && (
        <div className="dashboard-bottom-note">
          <TrendingUp size={16} />
          <span>
            Stay on top of your incidents and keep your operations healthy.
          </span>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
