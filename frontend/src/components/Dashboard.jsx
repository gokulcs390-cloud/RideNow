
function Dashboard() {
  return (
    <div className="dashboard-container">
      <h1>RideNow Dashboard</h1>
      <p>Ride booking overview</p>

      <div className="dashboard-grid">

        <div className="dashboard-card">
          <h2>24</h2>
          <p>Total Bookings</p>
        </div>

        <div className="dashboard-card">
          <h2>5</h2>
          <p>Pending Rides</p>
        </div>

        <div className="dashboard-card">
          <h2>15</h2>
          <p>Completed Rides</p>
        </div>

        <div className="dashboard-card">
          <h2>4</h2>
          <p>Cancelled Rides</p>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
