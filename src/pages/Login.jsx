// Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, getCurrentUser } from "../api/api";
import "./LoginStyle.css";

export default function Login() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    try {
      const response = await loginUser(email, password);
      if (response.data.success) {
        const { access_token, refresh_token } = response.data.data;
        localStorage.setItem("token",         access_token);
        localStorage.setItem("refresh_token", refresh_token);

        const userRes     = await getCurrentUser();
        const currentUser = userRes.data.data;
        localStorage.setItem("role",          currentUser.role);
        localStorage.setItem("userId",        currentUser.id);
        localStorage.setItem("userFirstname", currentUser.firstname || "");
        localStorage.setItem("userLastname",  currentUser.lastname  || "");
        localStorage.setItem("userEmail",     currentUser.email);

        navigate("/dashboard/users");
      } else {
        setError("Login failed. Please check your credentials.");
      }
    } catch {
      setError("Wrong email or password. Please try again.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="wrapper">
      <div className="card">
        {/* Logo */}
        <div className="login-logo">⚡</div>

        <h2>Welcome Back</h2>
        <p className="subtitle">Sign in to your admin panel</p>

        {error && <div className="error-message">⚠ {error}</div>}

        <div className="input-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        <button onClick={handleLogin}>Sign In →</button>

        <p className="login-footer">Nexus Admin Panel · Secure Access</p>
      </div>
    </div>
  );
}
