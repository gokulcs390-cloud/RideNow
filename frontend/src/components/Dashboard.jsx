
import { useEffect, useState } from "react";
import api from "../services/api";

function Dashboard() {

  const [stats, setStats] = useState({
    total_users: 0,
    total_rides: 0,
    pending_rides: 0,
    completed_rides: 0,
    cancelled_rides: 0
  });

  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [processingUserId, setProcessingUserId] = useState(null);

  const [error, setError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  // Fetch Dashboard Statistics
  async function fetchStats() {
    try {
      const response = await api.get("/api/admin/dashboard/");
      setStats(response.data);
      setError("");
    } catch (error) {
      console.error("Dashboard API Error:", error.response?.data || error.message);

      if (error.response?.status === 401) {
        setError("Please login with your admin account.");
      } else if (error.response?.status === 403) {
        setError("Access denied! Admin permission required.");
      } else {
        setError("Unable to load dashboard statistics.");
      }
    } finally {
      setLoading(false);
    }
  }

  // Fetch Registered Users
  async function fetchUsers() {
    try {
      const response = await api.get("/api/accounts/admin/users/");
      setUsers(response.data);
      setUsersError("");
    } catch (error) {
      console.error("Users API Error:", error.response?.data || error.message);
      setUsersError("Unable to load registered users.");
    } finally {
      setUsersLoading(false);
    }
  }

  // Initial Dashboard Loading
  useEffect(() => {
    fetchStats();
    fetchUsers();
  }, []);

  // Fetch Individual User Details
  async function handleViewDetails(userId) {
    setDetailsLoading(true);
    setDetailsError("");
    setSelectedUser(null);

    try {
      const response = await api.get(
        `/api/accounts/admin/users/${userId}/`
      );

      setSelectedUser(response.data);
    } catch (error) {
      console.error("User Details API Error:", error.response?.data || error.message);
      setDetailsError("Unable to load user details.");
    } finally {
      setDetailsLoading(false);
    }
  }

  // Close User Details
  function handleCloseDetails() {
    setSelectedUser(null);
    setDetailsError("");
  }

  // Activate / Deactivate User
  async function handleToggleStatus(user) {

    const newStatus = !user.is_active;

    const confirmMessage = newStatus
      ? `Are you sure you want to activate ${user.username}?`
      : `Are you sure you want to deactivate ${user.username}?`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    setProcessingUserId(user.id);
    setActionMessage("");
    setActionError("");

    try {
      const response = await api.patch(
        `/api/accounts/admin/users/${user.id}/status/`,
        {
          is_active: newStatus
        }
      );

      setActionMessage(response.data.message);

      await fetchUsers();
      await fetchStats();

      if (selectedUser?.id === user.id) {
        setSelectedUser({
          ...selectedUser,
          is_active: newStatus
        });
      }

    } catch (error) {
      console.error("User Status API Error:", error.response?.data || error.message);

      setActionError(
        error.response?.data?.message ||
        "Unable to update user status."
      );
    } finally {
      setProcessingUserId(null);
    }
  }

  // Delete User
  async function handleDeleteUser(user) {

    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete ${user.username}?`
    );

    if (!confirmDelete) {
      return;
    }

    setProcessingUserId(user.id);
    setActionMessage("");
    setActionError("");

    try {
      const response = await api.delete(
        `/api/accounts/admin/users/${user.id}/delete/`
      );

      setActionMessage(response.data.message);

      if (selectedUser?.id === user.id) {
        setSelectedUser(null);
      }

      await fetchUsers();
      await fetchStats();

    } catch (error) {
      console.error("Delete User API Error:", error.response?.data || error.message);

      setActionError(
        error.response?.data?.message ||
        "Unable to delete user."
      );
    } finally {
      setProcessingUserId(null);
    }
  }

  if (loading) {
    return <h2>Loading Dashboard...</h2>;
  }

  return (

    <div className="dashboard-container">

      <h1>RideNow Admin Dashboard</h1>

      <p>Live ride booking overview</p>

      {/* Dashboard Statistics */}

      {error && (
        <p style={{ color: "red", fontWeight: "bold" }}>
          {error}
        </p>
      )}

      {!error && (

        <div className="dashboard-grid">

          <div className="dashboard-card">
            <h2>{stats.total_users}</h2>
            <p>Total Registered Users</p>
          </div>

          <div className="dashboard-card">
            <h2>{stats.total_rides}</h2>
            <p>Total Bookings</p>
          </div>

          <div className="dashboard-card">
            <h2>{stats.pending_rides}</h2>
            <p>Pending Rides</p>
          </div>

          <div className="dashboard-card">
            <h2>{stats.completed_rides}</h2>
            <p>Completed Rides</p>
          </div>

          <div className="dashboard-card">
            <h2>{stats.cancelled_rides}</h2>
            <p>Cancelled Rides</p>
          </div>

        </div>
      )}

      {/* Registered Users */}

      <div style={{ marginTop: "40px" }}>

        <h2>Registered Users</h2>

        <p>All RideNow registered user details</p>

        {actionMessage && (
          <p style={{ color: "green", fontWeight: "bold" }}>
            {actionMessage}
          </p>
        )}

        {actionError && (
          <p style={{ color: "red", fontWeight: "bold" }}>
            {actionError}
          </p>
        )}

        {usersLoading && <h3>Loading Users...</h3>}

        {usersError && (
          <p style={{ color: "red" }}>
            {usersError}
          </p>
        )}

        {!usersLoading && !usersError && (

          <div style={{
            overflowX: "auto",
            marginTop: "20px"
          }}>

            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left"
            }}>

              <thead>

                <tr style={{
                  backgroundColor: "#222",
                  color: "white"
                }}>

                  <th style={{ padding: "12px" }}>ID</th>
                  <th style={{ padding: "12px" }}>Username</th>
                  <th style={{ padding: "12px" }}>Email</th>
                  <th style={{ padding: "12px" }}>Phone</th>
                  <th style={{ padding: "12px" }}>Status</th>
                  <th style={{ padding: "12px" }}>Action</th>

                </tr>

              </thead>

              <tbody>

                {users.length > 0 ? (

                  users.map((user) => (

                    <tr
                      key={user.id}
                      style={{ borderBottom: "1px solid #ddd" }}
                    >

                      <td style={{ padding: "12px" }}>
                        {user.id}
                      </td>

                      <td style={{ padding: "12px" }}>
                        {user.username}
                      </td>

                      <td style={{ padding: "12px" }}>
                        {user.email}
                      </td>

                      <td style={{ padding: "12px" }}>
                        {user.phone || "Not Provided"}
                      </td>

                      <td style={{ padding: "12px" }}>

                        <span style={{
                          color: user.is_active ? "green" : "red",
                          fontWeight: "bold"
                        }}>
                          {user.is_active ? "Active" : "Inactive"}
                        </span>

                      </td>

                      <td style={{
                        padding: "12px",
                        minWidth: "260px"
                      }}>

                        <button
                          onClick={() => handleViewDetails(user.id)}
                          style={{
                            padding: "8px 12px",
                            margin: "3px",
                            backgroundColor: "#007bff",
                            color: "white",
                            border: "none",
                            borderRadius: "5px",
                            cursor: "pointer"
                          }}
                        >
                          View Details
                        </button>

                        {/* Do not show management buttons for admin accounts */}

                        {!user.is_staff && !user.is_superuser && (

                          <>

                            <button
                              onClick={() => handleToggleStatus(user)}
                              disabled={processingUserId === user.id}
                              style={{
                                padding: "8px 12px",
                                margin: "3px",
                                backgroundColor: user.is_active ? "#ffc107" : "#28a745",
                                color: user.is_active ? "black" : "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer"
                              }}
                            >
                              {processingUserId === user.id
                                ? "Processing..."
                                : user.is_active
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>

                            <button
                              onClick={() => handleDeleteUser(user)}
                              disabled={processingUserId === user.id}
                              style={{
                                padding: "8px 12px",
                                margin: "3px",
                                backgroundColor: "#dc3545",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer"
                              }}
                            >
                              Delete
                            </button>

                          </>

                        )}

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td
                      colSpan="6"
                      style={{
                        padding: "15px",
                        textAlign: "center"
                      }}
                    >
                      No registered users found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* Individual User Details */}

      {detailsLoading && (
        <h3 style={{ marginTop: "30px" }}>
          Loading User Details...
        </h3>
      )}

      {detailsError && (
        <p style={{ color: "red", marginTop: "20px" }}>
          {detailsError}
        </p>
      )}

      {selectedUser && (

        <div style={{
          marginTop: "35px",
          padding: "25px",
          border: "1px solid #ddd",
          borderRadius: "10px",
          backgroundColor: "#f8f9fa"
        }}>

          <h2>User Details</h2>

          <p>
            <strong>User ID:</strong> {selectedUser.id}
          </p>

          <p>
            <strong>Username:</strong> {selectedUser.username}
          </p>

          <p>
            <strong>Email:</strong> {selectedUser.email}
          </p>

          <p>
            <strong>Phone Number:</strong>{" "}
            {selectedUser.phone || "Not Provided"}
          </p>

          <p>
            <strong>Account Status:</strong>{" "}
            <span style={{
              color: selectedUser.is_active ? "green" : "red",
              fontWeight: "bold"
            }}>
              {selectedUser.is_active ? "Active" : "Inactive"}
            </span>
          </p>

          <p>
            <strong>Registration Date:</strong>{" "}
            {new Date(selectedUser.date_joined).toLocaleString()}
          </p>

          <button
            onClick={handleCloseDetails}
            style={{
              marginTop: "15px",
              padding: "10px 18px",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer"
            }}
          >
            Close Details
          </button>

        </div>

      )}

    </div>

  );
}

export default Dashboard;
