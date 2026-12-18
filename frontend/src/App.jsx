
import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import RideForm from "./components/RideForm";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RideHistory from "./pages/RideHistory";
import "./App.css";

function App() {

  const [page, setPage] = useState("home");

  // Load bookings and fix duplicate IDs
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
        bookingId: bookingId
      };

    });

    localStorage.setItem(
      "ridenowBookings",
      JSON.stringify(updatedBookings)
    );

    return updatedBookings;

  });

  // Store latest booking number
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

  // Save bookings
  useEffect(() => {

    localStorage.setItem(
      "ridenowBookings",
      JSON.stringify(bookings)
    );

  }, [bookings]);

  // Save booking number
  useEffect(() => {

    localStorage.setItem(
      "ridenowBookingNumber",
      bookingNumber
    );

  }, [bookingNumber]);

  // Create new booking with date and time
  const handleBookingConfirmed = (newBooking) => {

    const newNumber = bookingNumber + 1;

    // Get current date and time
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

    setBookingNumber(newNumber);

    setBookings((previousBookings) => [
      ...previousBookings,
      bookingWithId
    ]);

    return bookingWithId;

  };

  // Cancel booking
  const handleCancelBooking = (bookingId) => {

    setBookings((previousBookings) =>
      previousBookings.map((ride) =>
        ride.bookingId === bookingId
          ? { ...ride, status: "Cancelled" }
          : ride
      )
    );

  };

  // Complete booking
  const handleCompleteBooking = (bookingId) => {

    setBookings((previousBookings) =>
      previousBookings.map((ride) =>
        ride.bookingId === bookingId
          ? { ...ride, status: "Completed" }
          : ride
      )
    );

  };

  // Delete booking
  const handleDeleteBooking = (bookingId) => {

    setBookings((previousBookings) =>
      previousBookings.filter(
        (ride) => ride.bookingId !== bookingId
      )
    );

  };

  // Login page
  if (page === "login") {

    return (
      <div>

        <button onClick={() => setPage("home")}>
          Back to Home
        </button>

        <Login />

      </div>
    );

  }

  // Register page
  if (page === "register") {

    return (
      <div>

        <button onClick={() => setPage("home")}>
          Back to Home
        </button>

        <Register />

      </div>
    );

  }

  // Ride History page
  if (page === "history") {

    return (
      <div>

        <button onClick={() => setPage("home")}>
          Back to Home
        </button>

        <RideHistory
          bookings={bookings}
          onCancelBooking={handleCancelBooking}
          onDeleteBooking={handleDeleteBooking}
          onCompleteBooking={handleCompleteBooking}
        />

      </div>
    );

  }

  // Home page
  return (

    <div>

      <Navbar />

      <div className="auth-buttons">

        <button onClick={() => setPage("login")}>
          Login
        </button>

        <button onClick={() => setPage("register")}>
          Register
        </button>

        <button onClick={() => setPage("history")}>
          My Rides
        </button>

      </div>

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

      <div id="booking">

        <RideForm
          onBookingConfirmed={handleBookingConfirmed}
        />

      </div>

    </div>

  );

}

export default App;
