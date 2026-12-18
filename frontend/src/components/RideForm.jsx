
import { useState } from "react";
import FareDisplay from "./FareDisplay";
import BookingConfirmation from "./BookingConfirmation";

function RideForm({ onBookingConfirmed }) {

  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [distance, setDistance] = useState("");

  const [fare, setFare] = useState(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingId, setBookingId] = useState("");

  // Calculate Fare
  const calculateFare = () => {

    if (!pickup.trim() || !drop.trim() || !distance) {
      alert("Please enter all ride details");
      return;
    }

    if (pickup.trim().toLowerCase() === drop.trim().toLowerCase()) {
      alert("Pickup and Drop locations cannot be same");
      return;
    }

    if (Number(distance) <= 0 || !Number.isFinite(Number(distance))) {
      alert("Distance must be greater than zero");
      return;
    }

    const total = 30 + Number(distance) * 12;

    setFare(total);
    setBookingConfirmed(false);
  };

  // Confirm Booking
  const confirmBooking = () => {

    const newBooking = {
      pickup: pickup,
      drop: drop,
      distance: Number(distance),
      fare: fare,
      status: "Pending"
    };

    const createdBooking = onBookingConfirmed(newBooking);

    setBookingId(createdBooking.bookingId);
    setBookingConfirmed(true);
  };

  // Reset Booking
  const resetBooking = () => {

    setPickup("");
    setDrop("");
    setDistance("");
    setFare(null);
    setBookingConfirmed(false);
    setBookingId("");
  };

  return (
    <section className="booking-section">

      <h2>Book Your Ride</h2>

      <p>Enter your pickup and destination details</p>

      <div className="booking-form">

        <label>Pickup Location</label>

        <input
          type="text"
          placeholder="Enter pickup location"
          value={pickup}
          onChange={(e) => {
            setPickup(e.target.value);
            setFare(null);
            setBookingConfirmed(false);
          }}
        />

        <label>Drop Location</label>

        <input
          type="text"
          placeholder="Enter drop location"
          value={drop}
          onChange={(e) => {
            setDrop(e.target.value);
            setFare(null);
            setBookingConfirmed(false);
          }}
        />

        <label>Distance (KM)</label>

        <input
          type="number"
          placeholder="Enter distance"
          value={distance}
          onChange={(e) => {
            setDistance(e.target.value);
            setFare(null);
            setBookingConfirmed(false);
          }}
        />

        <button onClick={calculateFare}>
          Calculate Fare
        </button>

        {fare !== null && (
          <>
            <FareDisplay
              pickup={pickup}
              drop={drop}
              distance={distance}
              fare={fare}
            />

            {!bookingConfirmed && (
              <button onClick={confirmBooking}>
                Confirm Booking
              </button>
            )}

            {bookingConfirmed && (
              <BookingConfirmation
                bookingId={bookingId}
                pickup={pickup}
                drop={drop}
                distance={distance}
                fare={fare}
                onBookAnother={resetBooking}
              />
            )}

          </>
        )}

      </div>

    </section>
  );
}

export default RideForm;
