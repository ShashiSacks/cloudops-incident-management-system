
import { useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { getActivityLogs } from "../api/activityLogs";

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getActivityLogs({ limit: 100 });
      setLogs(response.logs || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load activity logs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadLogs = async () => {
      try {
        const response = await getActivityLogs({ limit: 50 });
        if (!ignore) {
          setLogs(response.logs || []);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message || "Unable to load activity logs."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadLogs();

    return () => {
      ignore = true;
    };
  }, []);

  const formatAction = (action) =>
    action.replaceAll("_", " ").toLowerCase();

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Activity Logs</h1>
          <p>Track actions and changes across your incidents.</p>
        </div>

        <button className="secondary-button" onClick={fetchLogs}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>{logs.length} activities recorded</p>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="page-loading">Loading activity logs...</div>
        ) : logs.length === 0 ? (
          <div className="empty-state">
            <Activity size={32} />
            <h3>No activity recorded</h3>
            <p>Actions performed in the system will appear here.</p>
          </div>
        ) : (
          <div className="activity-list">
            {logs.map((log) => (
              <div className="activity-item" key={log._id}>
                <div className="activity-icon">
                  <Activity size={18} />
                </div>

                <div className="activity-content">
                  <strong>{formatAction(log.action)}</strong>

                  <p>
                    {log.performedBy?.name || "Unknown user"}
                    {log.details?.title
                      ? ` • ${log.details.title}`
                      : ""}
                  </p>

                  <span>
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ActivityLogs;
