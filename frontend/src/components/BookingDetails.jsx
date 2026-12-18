
function BookingDetails({ booking, onBack }) {
  if (!booking) {
    return null;
  }

  return (
    <div className="booking-details-container">
      <h1>Booking Details</h1>

      <div className="booking-details-card">
        <h2>
          {booking.pickup} → {booking.drop}
        </h2>

        <p>
          <strong>Booking ID:</strong> {booking.bookingId}
        </p>

        <p>
          <strong>Booking Date:</strong>{" "}
          {booking.bookingDate || "Not Available"}
        </p>

        <p>
          <strong>Booking Time:</strong>{" "}
          {booking.bookingTime || "Not Available"}
        </p>

        <p>
          <strong>Vehicle Type:</strong>{" "}
          {booking.vehicle || "Not Available"}
        </p>

        <p>
          <strong>Pickup Location:</strong> {booking.pickup}
        </p>

        <p>
          <strong>Drop Location:</strong> {booking.drop}
        </p>

        <p>
          <strong>Distance:</strong> {booking.distance} KM
        </p>

        <p>
          <strong>Base Fare:</strong>{" "}
          ₹{booking.baseFare ?? "Not Available"}
        </p>

        <p>
          <strong>Total Fare:</strong> ₹{booking.fare}
        </p>

        <p>
          <strong>Status:</strong> {booking.status}
        </p>

        <button onClick={onBack}>
          Back to My Rides
        </button>
      </div>
    </div>
  );
}

export default BookingDetails;
