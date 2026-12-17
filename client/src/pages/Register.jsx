
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Activity,
  Shield,
  Zap,
} from "lucide-react";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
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
              YOUR OPERATIONS WORKSPACE
            </span>

            <h1>
              Better visibility.
              <br />
              <span>Better operations.</span>
            </h1>

            <p>
              Bring your incident reporting and resolution workflow
              together. Create your account and get started.
            </p>

            <div className="auth-feature-list">
              <div>
                <span><Activity size={19} /></span>
                <div>
                  <strong>Report with clarity</strong>
                  <small>Keep every infrastructure issue documented.</small>
                </div>
              </div>

              <div>
                <span><Shield size={19} /></span>
                <div>
                  <strong>Stay accountable</strong>
                  <small>Know who owns an incident and its progress.</small>
                </div>
              </div>

              <div>
                <span><Zap size={19} /></span>
                <div>
                  <strong>Resolve efficiently</strong>
                  <small>Follow issues from report to resolution.</small>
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

          <div className="auth-form-heading">
            <span className="auth-form-kicker">EMPLOYEE REGISTRATION</span>
            <h2>Create your employee account</h2>
            <p>
              Register with your work email to report and track incidents.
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
              <label htmlFor="name">Full name</label>
              <div className="auth-input">
                <User size={18} />
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={50}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="email">Work email</label>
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
                  placeholder="Create a password (8+ characters)"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  autoComplete="new-password"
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
              <small className="auth-field-hint">
                Use at least 8 characters for your password.
              </small>
            </div>

            <div className="auth-field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <div className="auth-input">
                <Lock size={18} />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create employee account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-form-bottom">
            <p>
              Already have an employee account?{" "}
              <Link to="/login">Sign in</Link>
            </p>
          </div>

          <div className="auth-security-note">
            <ShieldCheck size={16} />
            <span>
              Public registration creates an Employee account. Engineer access
              is provisioned by an administrator.
            </span>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Register;
