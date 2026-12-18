
import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate
} from "react-router-dom";

import Navbar from "./components/Navbar";
import RideForm from "./components/RideForm";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RideHistory from "./pages/RideHistory";
import Dashboard from "./components/Dashboard";
import { createBooking } from "./services/bookingService";

import "./App.css";


// Home Page
function Home({ bookings, onBookingConfirmed }) {
  return (
    <div>
      <Navbar />

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <h1>
            Book Your Bike Ride
            <br />
            Easily with <span>RideNow</span>
          </h1>

          <p>Fast • Affordable • Reliable</p>

          <button
            className="ride-btn"
            onClick={() => {
              document.getElementById("booking").scrollIntoView({
                behavior: "smooth"
              });
            }}
          >
            Find a Ride →
          </button>
        </div>

        <div className="hero-image">
          <div className="city">🏙️</div>
          <div className="scooter">🛵</div>
          <div className="location">📍</div>
        </div>
      </section>

     

      {/* Booking Form */}
      <div id="booking">
        <RideForm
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
  onCompleteBooking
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


// Main App Content
function AppContent() {

  const [bookings, setBookings] = useState(() => {

    const savedBookings = JSON.parse(
      localStorage.getItem("ridenowBookings") || "[]"
    );

    const usedIds = new Set();

    let nextNumber = 1000;

    const updatedBookings = savedBookings.map((ride) => {

      const oldNumber = Number(
        String(ride.bookingId || "").replace("RN", "")
      );

      let bookingId = ride.bookingId;

      if (!bookingId || usedIds.has(bookingId)) {

        nextNumber = Math.max(nextNumber, 1000) + 1;

        bookingId = `RN${nextNumber}`;

        while (usedIds.has(bookingId)) {
          nextNumber++;
          bookingId = `RN${nextNumber}`;
        }

      } else {
        nextNumber = Math.max(nextNumber, oldNumber);
      }

      usedIds.add(bookingId);

      return {
        ...ride,
        bookingId
      };

    });

    localStorage.setItem(
      "ridenowBookings",
      JSON.stringify(updatedBookings)
    );

    return updatedBookings;

  });


  const [bookingNumber, setBookingNumber] = useState(() => {

    const savedNumber = Number(
      localStorage.getItem("ridenowBookingNumber") || 1000
    );

    const savedBookings = JSON.parse(
      localStorage.getItem("ridenowBookings") || "[]"
    );

    const highestNumber = savedBookings.reduce((max, ride) => {

      const number = Number(
        String(ride.bookingId || "").replace("RN", "")
      );

      return Number.isFinite(number)
        ? Math.max(max, number)
        : max;

    }, 1000);

    return Math.max(savedNumber, highestNumber);

  });


  // Save Bookings
  useEffect(() => {
    localStorage.setItem(
      "ridenowBookings",
      JSON.stringify(bookings)
    );
  }, [bookings]);


  // Save Booking Number
  useEffect(() => {
    localStorage.setItem(
      "ridenowBookingNumber",
      bookingNumber
    );
  }, [bookingNumber]);


  // Confirm Booking (Async)
  const handleBookingConfirmed = async (newBooking) => {

    const newNumber = bookingNumber + 1;

    const now = new Date();

    const bookingWithId = {
      ...newBooking,
      bookingId: `RN${newNumber}`,
      bookingDate: now.toLocaleDateString("en-IN"),
      bookingTime: now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    // Wait for booking service
    const result = await createBooking(bookingWithId);

    setBookingNumber(newNumber);

    setBookings((previousBookings) => [
      ...previousBookings,
      result
    ]);

    return result;

  };


  // Cancel Booking
  const handleCancelBooking = (bookingId) => {

    setBookings((previousBookings) =>
      previousBookings.map((ride) =>
        ride.bookingId === bookingId
          ? { ...ride, status: "Cancelled" }
          : ride
      )
    );

  };


  // Complete Booking
  const handleCompleteBooking = (bookingId) => {

    setBookings((previousBookings) =>
      previousBookings.map((ride) =>
        ride.bookingId === bookingId
          ? { ...ride, status: "Completed" }
          : ride
      )
    );

  };


  // Delete Booking
  const handleDeleteBooking = (bookingId) => {

    setBookings((previousBookings) =>
      previousBookings.filter(
        (ride) => ride.bookingId !== bookingId
      )
    );

  };


  return (
    <Routes>

      <Route
        path="/"
        element={
          <Home
            bookings={bookings}
            onBookingConfirmed={handleBookingConfirmed}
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

      <Route
        path="/history"
        element={
          <HistoryPage
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onDeleteBooking={handleDeleteBooking}
            onCompleteBooking={handleCompleteBooking}
          />
        }
      />

      <Route
        path="/dashboard"
        element={<DashboardPage />}
      />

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
