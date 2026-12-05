
import { useState } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { loginUser, registerUser, getCurrentUser } from "../lib/api";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        await registerUser({ name, email, password });
      }

      await loginUser(email, password);
      await getCurrentUser();

      window.location.href = "/dashboard";
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-decoration">
        <a href="/" className="auth-brand">
          <span className="brand-mark">C</span>
          Civic<span>Track</span>
        </a>

        <div className="auth-message">
          <span className="eyebrow">YOUR CITY. YOUR VOICE.</span>
          <h1>
            Change begins
            <br />
            <span>with speaking up.</span>
          </h1>
          <p>
            Report local problems, follow their progress, and help make
            your community better.
          </p>
          <div className="auth-trust">
            <ShieldCheck size={18} />
            A platform for community participation
          </div>
        </div>

        <span className="auth-decoration-footer">
          CIVICTRACK / COMMUNITY FIRST
        </span>
      </div>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <a href="/" className="auth-back">
            <ArrowLeft size={16} /> Back to home
          </a>

          <span className="eyebrow">
            {isRegister ? "JOIN THE COMMUNITY" : "WELCOME BACK"}
          </span>

          <h2>{isRegister ? "Create your account." : "Good to see you."}</h2>

          <p className="auth-description">
            {isRegister
              ? "Create an account to start reporting and tracking civic issues."
              : "Sign in to continue to your CivicTrack dashboard."}
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <label>
                Full name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  minLength={2}
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                minLength={8}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
              />
              {isRegister && (
                <span className="field-hint">
                  Use at least 8 characters.
                </span>
              )}
            </label>

            {error && <div className="auth-error" role="alert">{error}</div>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to CivicTrack?"}{" "}
            <a href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Sign in" : "Create an account"}
            </a>
          </p>

          <p className="auth-legal">
            By continuing, you agree to use CivicTrack responsibly and provide
            accurate information.
          </p>
        </div>
      </section>
    </main>
  );
}
