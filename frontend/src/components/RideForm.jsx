
import { useState } from "react";
import FareDisplay from "./FareDisplay";
import BookingConfirmation from "./BookingConfirmation";
import RideOptions from "./RideOptions";

function RideForm({ onBookingConfirmed }) {

  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [distance, setDistance] = useState("");

  const [selectedRide, setSelectedRide] = useState(null);

  const [fare, setFare] = useState(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [isBooking, setIsBooking] = useState(false);

  // Vehicle Selection
  const handleRideSelected = (ride) => {
    setSelectedRide(ride);
    setFare(null);
    setBookingConfirmed(false);
  };

  // Calculate Fare
  const calculateFare = () => {

    if (!selectedRide) {
      alert("Please select a ride first");
      return;
    }

    if (!pickup.trim() || !drop.trim() || !distance) {
      alert("Please enter all ride details");
      return;
    }

    if (pickup.trim().toLowerCase() === drop.trim().toLowerCase()) {
      alert("Pickup and Drop locations cannot be same");
      return;
    }

    const km = Number(distance);

    if (!Number.isFinite(km) || km <= 0) {
      alert("Distance must be greater than zero");
      return;
    }

    // Sample vehicle-wise pricing
    const perKmRates = {
      Bike: 12,
      Auto: 15,
      Car: 20
    };

    const perKmRate = perKmRates[selectedRide.name];

    const total = selectedRide.price + (km * perKmRate);

    setFare(total);
    setBookingConfirmed(false);
  };


  // Confirm Booking
  const confirmBooking = async () => {

    if (isBooking) return;

    setIsBooking(true);

    try {

      const newBooking = {
        pickup: pickup,
        drop: drop,
        distance: Number(distance),
        vehicle: selectedRide.name,
        baseFare: selectedRide.price,
        fare: fare,
        status: "Pending"
      };

      const createdBooking = await onBookingConfirmed(newBooking);

      setBookingId(createdBooking.bookingId);
      setBookingConfirmed(true);

    } catch (error) {

      alert("Booking failed. Please try again.");
      console.error("Booking Error:", error);

    } finally {

      setIsBooking(false);

    }
  };


  // Reset Booking
  const resetBooking = () => {

    setPickup("");
    setDrop("");
    setDistance("");
    setSelectedRide(null);
    setFare(null);
    setBookingConfirmed(false);
    setBookingId("");
  };


  return (
    <section className="booking-section">

      <RideOptions
        onRideSelected={handleRideSelected}
      />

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

        <button
          onClick={calculateFare}
          disabled={isBooking}
        >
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
              <button
                onClick={confirmBooking}
                disabled={isBooking}
              >
                {isBooking ? "Confirming..." : "Confirm Booking"}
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
