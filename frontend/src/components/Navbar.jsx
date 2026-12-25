import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();

  const { isLoggedIn, logout } = useAuth();

  async function handleLogout() {
    await logout();

    alert("Logged out successfully!");
    navigate("/login");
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