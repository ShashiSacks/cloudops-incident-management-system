
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  ShieldCheck,
  Search,
  RefreshCw,
  UserCog,
  Power,
} from "lucide-react";
import { getUsers, createEngineer, updateUser } from "../api/users";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getUsers();
      setUsers(response.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadUsers = async () => {
      try {
        const response = await getUsers();
        if (!ignore) {
          setUsers(response.users || []);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message || "Unable to load users."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      ignore = true;
    };
  }, []);

  const handleCreateEngineer = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const response = await createEngineer(formData);

      setMessage(response.message);
      setFormData({ name: "", email: "", password: "" });
      setShowForm(false);

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create engineer."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      setError("");
      setMessage("");

      const response = await updateUser(id, { role });

      setMessage(response.message);
      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update user role."
      );
    }
  };

  const handleStatusChange = async (targetUser, isActive) => {
    if (!isActive) {
      const confirmed = window.confirm(
        `Are you sure you want to deactivate ${targetUser.name}? They will no longer be able to sign in.`
      );
      if (!confirmed) return;
    }

    try {
      setError("");
      setMessage("");

      const response = await updateUser(targetUser._id, { isActive });

      setMessage(response.message);
      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update account status."
      );
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();
    const matchesSearch =
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query);
    const matchesRole = !roleFilter || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const stats = {
    total: users.length,
    engineers: users.filter((user) => user.role === "engineer").length,
    employees: users.filter((user) => user.role === "viewer").length,
    inactive: users.filter((user) => !user.isActive).length,
  };

  return (
    <div className="user-management-page">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">ADMINISTRATION</span>
          <h1>User Management</h1>
          <p>Manage CloudOps workspace members and their access.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            setMessage("");
          }}
        >
          <UserPlus size={18} />
          Add Engineer
        </button>
      </div>

      {error && <div className="user-alert error">{error}</div>}
      {message && <div className="user-alert success">{message}</div>}

      <div className="user-stats">
        <div className="user-stat-card">
          <Users size={21} />
          <span>Total Users</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="user-stat-card">
          <UserCog size={21} />
          <span>Engineers</span>
          <strong>{stats.engineers}</strong>
        </div>

        <div className="user-stat-card">
          <ShieldCheck size={21} />
          <span>Employees</span>
          <strong>{stats.employees}</strong>
        </div>

        <div className="user-stat-card">
          <Power size={21} />
          <span>Inactive Accounts</span>
          <strong>{stats.inactive}</strong>
        </div>
      </div>

      {showForm && (
        <section className="user-form-card">
          <div className="user-form-heading">
            <div>
              <h2>Create Engineer Account</h2>
              <p>Create login credentials for a new engineer.</p>
            </div>
          </div>

          <form onSubmit={handleCreateEngineer} className="user-create-form">
            <label>
              Full name
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                minLength={2}
                maxLength={50}
                required
              />
            </label>

            <label>
              Email address
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </label>

            <label>
              Temporary password
              <input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                minLength={8}
                required
              />
            </label>

            <div className="user-form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={submitting}
              >
                {submitting ? "Creating..." : "Create Engineer"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="users-table-card">
        <div className="users-table-header">
          <div>
            <h2>Workspace Members</h2>
            <p>View and manage registered accounts.</p>
          </div>

          <button
            className="icon-button"
            onClick={fetchUsers}
            title="Refresh users"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <div className="users-filters">
          <div className="users-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, email or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter users by role"
            className="users-role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All roles</option>
            <option value="viewer">Employee</option>
            <option value="engineer">Engineer</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading users...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5">No users found.</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="user-table-identity">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </div>
                    </td>

                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {user.role === "viewer" ? "Employee" : user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          user.isActive ? "active" : "inactive"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      {user.role !== "admin" ? (
                        <div className="user-actions">
                          <select
                            aria-label={`Change role for ${user.name}`}
                            value={user.role}
                            onChange={(e) =>
                              handleRoleChange(user._id, e.target.value)
                            }
                          >
                            <option value="viewer">Employee</option>
                            <option value="engineer">Engineer</option>
                          </select>

                          <button
                            className={`status-action ${
                              user.isActive ? "deactivate" : "activate"
                            }`}
                            onClick={() =>
                              handleStatusChange(user, !user.isActive)
                            }
                          >
                            {user.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      ) : (
                        <span className="admin-label">Protected</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default UserManagement;
