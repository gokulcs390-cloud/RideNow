
function Navbar() {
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
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
        <button className="login-btn">Login</button>
      </div>
    </nav>
  );
}

export default Navbar;
