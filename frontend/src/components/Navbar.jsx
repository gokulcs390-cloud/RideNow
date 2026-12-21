
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Navbar() {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("access"))
  );

  async function handleLogout() {
    const refreshToken = localStorage.getItem("refresh");

    try {
      if (refreshToken) {
        await api.post("/api/accounts/logout/", {
          refresh: refreshToken,
        });
      }
    } catch (error) {
      console.error("Logout API Error:", error);
    } finally {
      // Clear local session even if backend is unavailable
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");

      setIsLoggedIn(false);
      alert("Logged out successfully!");
      navigate("/login");
    }
  }

  return (
    <nav className="navbar">
      <div className="logo">
        <span className="logo-icon">🛵</span>
        <div>
          <h2>Ride<span>Now</span></h2>
          <p>Your Ride, Your Way</p>
        </div>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/profile">Profile</Link>
        <Link to="/register">Register</Link>
        <Link to="/history">My Rides</Link>

        {isLoggedIn ? (
          <button
            type="button"
            className="login-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        ) : (
          <Link to="/login" className="login-btn">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
