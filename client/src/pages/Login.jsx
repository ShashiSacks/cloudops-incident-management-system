
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Activity,
  Shield,
  Zap,
  User,
  Wrench,
  ShieldAlert,
} from "lucide-react";

const MODE_TO_ROLE = {
  employee: "viewer",
  engineer: "engineer",
  admin: "admin",
};

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawMode = searchParams.get("mode");
  const initialMode =
    rawMode === "engineer" || rawMode === "admin" ? rawMode : "employee";
  const [mode, setMode] = useState(initialMode);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isEngineerMode = mode === "engineer";
  const isAdminMode = mode === "admin";

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setError("");
    if (nextMode === "employee") {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ mode: nextMode }, { replace: true });
    }
  };

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(formData, MODE_TO_ROLE[mode]);
      navigate("/dashboard");
    } catch (err) {
      if (err.response) {
        setError(
          err.response?.data?.message || "Login failed. Please try again."
        );
      } else if (err.request) {
        setError(
          "Unable to reach the CloudOps server. Please make sure the backend server is running."
        );
      } else {
        setError(err.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <Link to="/login" className="auth-logo">
            <span className="auth-logo-icon">
              <ShieldCheck size={25} />
            </span>
            <span>CloudOps</span>
          </Link>

          <div className="auth-hero">
            <span className="auth-eyebrow">
              <span className="auth-eyebrow-dot" />
              {isAdminMode
                ? "WORKSPACE ADMINISTRATION"
                : isEngineerMode
                  ? "ENGINEERING & OPERATIONS"
                  : "INCIDENT MANAGEMENT PLATFORM"}
            </span>

            <h1>
              {isAdminMode ? (
                <>
                  Govern your
                  <br />
                  entire <span>workspace.</span>
                </>
              ) : isEngineerMode ? (
                <>
                  Resolve with
                  <br />
                  full <span>precision.</span>
                </>
              ) : (
                <>
                  Stay ahead of
                  <br />
                  every <span>incident.</span>
                </>
              )}
            </h1>

            <p>
              {isAdminMode
                ? "Oversee all operational incidents, assign engineers, audit activity logs, and manage workspace access."
                : isEngineerMode
                  ? "Review assigned infrastructure incidents, update operational status, and document resolution notes."
                  : "One centralized workspace to report, track, assign, and resolve infrastructure incidents with confidence."}
            </p>

            <div className="auth-feature-list">
              <div>
                <span><Activity size={19} /></span>
                <div>
                  <strong>Real-time visibility</strong>
                  <small>Track incidents and resolution progress.</small>
                </div>
              </div>

              <div>
                <span><Shield size={19} /></span>
                <div>
                  <strong>Role-based access</strong>
                  <small>Secure workflows for every team member.</small>
                </div>
              </div>

              <div>
                <span><Zap size={19} /></span>
                <div>
                  <strong>Faster resolution</strong>
                  <small>Assign ownership and keep work moving.</small>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-visual-footer">
            <span>CloudOps Incident Management</span>
            <span>Built for reliable operations.</span>
          </div>
        </div>

        <div className="auth-decoration auth-decoration-one" />
        <div className="auth-decoration auth-decoration-two" />
      </section>

      <section className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            <span className="auth-logo-icon">
              <ShieldCheck size={23} />
            </span>
            <strong>CloudOps</strong>
          </div>

          <div className="auth-mode-tabs" role="tablist" aria-label="Sign in portal">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "employee"}
              className={`auth-mode-tab ${mode === "employee" ? "active" : ""}`}
              onClick={() => handleModeChange("employee")}
            >
              <User size={16} />
              Employee
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isEngineerMode}
              className={`auth-mode-tab ${isEngineerMode ? "active" : ""}`}
              onClick={() => handleModeChange("engineer")}
            >
              <Wrench size={16} />
              Engineer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isAdminMode}
              className={`auth-mode-tab ${isAdminMode ? "active" : ""}`}
              onClick={() => handleModeChange("admin")}
            >
              <ShieldAlert size={16} />
              Admin
            </button>
          </div>

          <div className="auth-form-heading">
            <span className="auth-form-kicker">
              {isAdminMode
                ? "ADMINISTRATION"
                : isEngineerMode
                  ? "ENGINEERING WORKSPACE"
                  : "EMPLOYEE PORTAL"}
            </span>
            <h2>
              {isAdminMode
                ? "Sign in as administrator"
                : isEngineerMode
                  ? "Sign in as an engineer"
                  : "Sign in to your account"}
            </h2>
            <p>
              {isAdminMode
                ? "Enter your administrator credentials to manage CloudOps."
                : isEngineerMode
                  ? "Enter your engineer credentials to manage assigned incidents."
                  : "Enter your work credentials to access your workspace."}
            </p>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              <ShieldCheck size={17} />
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <div className="auth-input">
                <Mail size={18} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="auth-input">
                <Lock size={18} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-form-bottom">
            {isAdminMode ? (
              <div className="auth-admin-notice">
                <ShieldCheck size={16} />
                <span>
                  Administrator access is restricted to authorized CloudOps
                  administrators.
                </span>
              </div>
            ) : isEngineerMode ? (
              <div className="auth-admin-notice">
                <ShieldCheck size={16} />
                <span>
                  Engineer access is provided by a CloudOps administrator.
                  Contact your admin if you need an engineer account.
                </span>
              </div>
            ) : (
              <p>
                Don&apos;t have an account?{" "}
                <Link to="/register">Create employee account</Link>
              </p>
            )}
          </div>

          <div className="auth-security-note">
            <ShieldCheck size={16} />
            <span>
              Your role is verified securely on the server after sign-in.
            </span>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Login;
