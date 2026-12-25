import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleLogin(e) {
    e.preventDefault();

    if (username === "" || password === "") {
      alert("Please enter all details");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/api/accounts/login/",
        {
          username: username,
          password: password
        }
      );

      // Update authentication state
      login(
        response.data.access,
        response.data.refresh
      );

      alert("Login Successful!");

      navigate("/");

    } catch (error) {
      console.error("Login Error:", error);

      if (error.response) {
        alert("Invalid username or password!");
      } else {
        alert("Backend connection failed!");
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <h1>RideNow</h1>
      <h2>Welcome Back!</h2>
      <p>Login to continue your ride.</p>

      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default Login;