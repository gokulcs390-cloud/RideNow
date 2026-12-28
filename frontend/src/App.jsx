
import { useState, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation
} from "react-router-dom";

import Navbar from "./components/Navbar";
import RideForm from "./components/RideForm";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import RideHistory from "./pages/RideHistory";
import Dashboard from "./components/Dashboard";
import Profile from "./pages/Profile";

import { createBooking } from "./services/bookingService";
import api, { testBackendConnection } from "./services/api";

import "./App.css";

// Tamil Nadu date format
const formatBookingDate = (date) => {
  return new Date(date).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
};

// Tamil Nadu time format
const formatBookingTime = (date) => {
  return new Date(date).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
};

// Convert backend ride data
const formatRide = (ride) => ({
  id: ride.id,
  bookingId: `RN${ride.id}`,
  pickup: ride.pickup_location,
  drop: ride.drop_location,
  distance: ride.distance,
  fare: ride.fare,
  status: ride.status,
  vehicle: ride.vehicle_type || "Not Available",
  baseFare: ride.base_fare ?? "Not Available",
  bookingDate: ride.created_at
    ? formatBookingDate(ride.created_at)
    : "Not Available",
  bookingTime: ride.created_at
    ? formatBookingTime(ride.created_at)
    : "Not Available"
});

// Home Page
function Home({ onBookingConfirmed, backendStatus }) {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");

  return (
    <div>
      <Navbar />

      <div
        style={{
          textAlign: "center",
          padding: "10px",
          background: "#f0f0f0",
          color: backendStatus.startsWith("Connected")
            ? "green"
            : "red",
          fontWeight: "bold"
        }}
      >
        Backend Status: {backendStatus}
      </div>

      <section className="hero" id="home">
        <div className="hero-content">
          <h1>
            Book Your Bike Ride
            <br />
            Easily with <span>RideNow</span>
          </h1>

          <p>Fast â€¢ Affordable â€¢ Reliable</p>

          <button
            className="ride-btn"
            onClick={() => {
              document.getElementById("booking").scrollIntoView({
                behavior: "smooth"
              });
            }}
          >
            Find a Ride â†’
          </button>
        </div>

        <div className="hero-image">
          <div className="city">ðŸ™ï¸</div>
          <div className="scooter">ðŸ›µ</div>
          <div className="location">ðŸ“</div>
        </div>
      </section>

      <div id="booking">
        <RideForm
          pickup={pickup}
          setPickup={setPickup}
          drop={drop}
          setDrop={setDrop}
          onBookingConfirmed={onBookingConfirmed}
        />
      </div>
    </div>
  );
}

// Login Page
function LoginPage() {
  const navigate = useNavigate();

  return (
    <div>
      <button onClick={() => navigate("/")}>
        Back to Home
      </button>

      <Login />
    </div>
  );
}

// Register Page
function RegisterPage() {
  const navigate = useNavigate();

  return (
    <div>
      <button onClick={() => navigate("/")}>
        Back to Home
      </button>

      <Register />
    </div>
  );
}

// Ride History Page
function HistoryPage({
  bookings,
  onCancelBooking,
  onDeleteBooking,
  onCompleteBooking,
  onViewDetails,
  pagination,
  currentPage,
  onPageChange,
  activeStatus,
  onStatusChange,
  ordering,
  onOrderingChange
}) {
  const navigate = useNavigate();

  return (
    <div>
      <button onClick={() => navigate("/")}>
        Back to Home
      </button>

      <RideHistory
        bookings={bookings}
        onCancelBooking={onCancelBooking}
        onDeleteBooking={onDeleteBooking}
        onCompleteBooking={onCompleteBooking}
        onViewDetails={onViewDetails}
        pagination={pagination}
        currentPage={currentPage}
        onPageChange={onPageChange}
        activeStatus={activeStatus}
        onStatusChange={onStatusChange}
        ordering={ordering}
        onOrderingChange={onOrderingChange}
      />
    </div>
  );
}

// Dashboard Page
function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div>
      <button onClick={() => navigate("/")}>
        Back to Home
      </button>

      <Dashboard />
    </div>
  );
}

// Profile Page
function ProfilePage() {
  const navigate = useNavigate();

  return (
    <div>
      <button onClick={() => navigate("/")}>
        Back to Home
      </button>

      <Profile />
    </div>
  );
}

// Main App Content
function AppContent() {
  const location = useLocation();

  const [backendStatus, setBackendStatus] = useState(
    "Connecting..."
  );

  const [bookings, setBookings] = useState([]);

  const [ridePage, setRidePage] = useState(1);

  const [ridePagination, setRidePagination] = useState({
    count: 0,
    next: null,
    previous: null
  });

  const [rideStatus, setRideStatus] = useState("All");

  const [rideOrdering, setRideOrdering] = useState("-created_at");

  const [bookingNumber, setBookingNumber] = useState(() => {
    return Number(
      localStorage.getItem("ridenowBookingNumber") || 1000
    );
  });

  // Test Backend Connection
  useEffect(() => {
    testBackendConnection()
      .then((data) => {
        setBackendStatus("Connected - " + data.message);
      })
      .catch((error) => {
        console.error("Backend Connection Error:", error);
        setBackendStatus("Connection Failed");
      });
  }, []);

  // Fetch Logged-in User's Rides
  useEffect(() => {
    const fetchRides = async () => {
      const token = localStorage.getItem("access");

      if (!token) {
        setBookings([]);

        setRidePagination({
          count: 0,
          next: null,
          previous: null
        });

        return;
      }

      try {
        const params = {
          page: ridePage,
          ordering: rideOrdering
        };

        if (rideStatus !== "All") {
          params.status = rideStatus;
        }

        const response = await api.get("/api/rides/", {
          params
        });

        const rides = response.data.results.map((ride) =>
          formatRide(ride)
        );

        setBookings(rides);

        setRidePagination({
          count: response.data.count,
          next: response.data.next,
          previous: response.data.previous
        });

      } catch (error) {
        console.error(
          "Failed to fetch rides:",
          error.response?.data || error.message
        );
      }
    };

    fetchRides();

  }, [
    location.pathname,
    ridePage,
    rideStatus,
    rideOrdering
  ]);

  const handleStatusChange = (status) => {
    setRideStatus(status);
    setRidePage(1);
  };

  const handleOrderingChange = (value) => {
    setRideOrdering(value);
    setRidePage(1);
  };

  const handlePageChange = (page) => {
    setRidePage(page);
  };

  // Confirm New Booking
  const handleBookingConfirmed = async (newBooking) => {
    const result = await createBooking(newBooking);

    setBookingNumber((previousNumber) => {
      const updatedNumber = previousNumber + 1;

      localStorage.setItem(
        "ridenowBookingNumber",
        updatedNumber
      );

      return updatedNumber;
    });

    const savedRide = {
      ...formatRide(result),
      ...result,

      id: result.id,
      bookingId: `RN${result.id}`,

      pickup: result.pickup_location || result.pickup,
      drop: result.drop_location || result.drop,

      distance: result.distance,
      fare: result.fare,
      status: result.status,

      vehicle:
        result.vehicle_type ||
        result.vehicle ||
        "Not Available",

      baseFare:
        result.base_fare ??
        result.baseFare ??
        "Not Available",

      bookingDate: result.created_at
        ? formatBookingDate(result.created_at)
        : "Not Available",

      bookingTime: result.created_at
        ? formatBookingTime(result.created_at)
        : "Not Available"
    };

    setBookings((previousBookings) => [
      savedRide,
      ...previousBookings
    ]);

    return savedRide;
  };

  // Day 47 - Fetch individual booking details from backend
  const handleViewBookingDetails = async (ride) => {
    const response = await api.get(
      `/api/rides/${ride.id}/`
    );

    return formatRide(response.data);
  };

  // Day 49 - Cancel Booking using dedicated backend endpoint
  const handleCancelBooking = async (bookingId) => {
    const ride = bookings.find(
      (item) => item.bookingId === bookingId
    );

    if (!ride) {
      alert("Booking not found!");
      return;
    }

    try {
      const response = await api.post(
        `/api/rides/cancel/${ride.id}/`
      );

      const updatedStatus = response.data.ride.status;

      setBookings((previousBookings) =>
        previousBookings.map((item) =>
          item.id === ride.id
            ? {
                ...item,
                status: updatedStatus
              }
            : item
        )
      );

      // If Pending filter is active, remove the cancelled ride
      if (rideStatus === "Pending") {
        setBookings((previousBookings) =>
          previousBookings.filter(
            (item) => item.id !== ride.id
          )
        );

        setRidePagination((previousPagination) => ({
          ...previousPagination,
          count: Math.max(0, previousPagination.count - 1)
        }));
      }

      alert(
        response.data.message ||
        "Booking Cancelled Successfully!"
      );

    } catch (error) {
      console.error(
        "Cancel Booking Error:",
        error.response?.data || error.message
      );

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.detail ||
        "Unable to cancel booking. Please try again.";

      alert(errorMessage);
    }
  };

  // Complete Ride
  const handleCompleteBooking = async (bookingId) => {
    const ride = bookings.find(
      (item) => item.bookingId === bookingId
    );

    if (!ride) {
      alert("Booking not found!");
      return;
    }

    try {
      const response = await api.patch(
        `/api/rides/${ride.id}/`,
        {
          status: "Completed"
        }
      );

      setBookings((previousBookings) =>
        previousBookings.map((item) =>
          item.id === ride.id
            ? {
                ...item,
                status: response.data.status
              }
            : item
        )
      );

      alert("Ride Completed Successfully!");

    } catch (error) {
      console.error(
        "Complete Ride Error:",
        error.response?.data || error.message
      );

      alert("Unable to complete ride. Please try again.");
    }
  };

  // Delete Booking
  const handleDeleteBooking = async (bookingId) => {
    const ride = bookings.find(
      (item) => item.bookingId === bookingId
    );

    if (!ride) {
      alert("Booking not found!");
      return;
    }

    try {
      await api.delete(
        `/api/rides/delete/${ride.id}/`
      );

      setBookings((previousBookings) =>
        previousBookings.filter(
          (item) => item.id !== ride.id
        )
      );

      alert("Booking Deleted Successfully!");

    } catch (error) {
      console.error(
        "Delete Booking Error:",
        error.response?.data || error.message
      );

      alert("Unable to delete booking. Please try again.");
    }
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          <Home
            onBookingConfirmed={handleBookingConfirmed}
            backendStatus={backendStatus}
          />
        }
      />

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/register"
        element={<RegisterPage />}
      />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/history"
          element={
            <HistoryPage
              bookings={bookings}
              onCancelBooking={handleCancelBooking}
              onDeleteBooking={handleDeleteBooking}
              onCompleteBooking={handleCompleteBooking}
              onViewDetails={handleViewBookingDetails}
              pagination={ridePagination}
              currentPage={ridePage}
              onPageChange={handlePageChange}
              activeStatus={rideStatus}
              onStatusChange={handleStatusChange}
              ordering={rideOrdering}
              onOrderingChange={handleOrderingChange}
            />
          }
        />

        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />

        <Route
          path="/profile"
          element={<ProfilePage />}
        />
      </Route>
    </Routes>
  );
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
