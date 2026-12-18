
function BookingConfirmation({
  bookingId,
  pickup,
  drop,
  distance,
  fare,
  onBookAnother
}) {
  return (
    <div className="booking-success">

      <h2>Booking Confirmed Successfully!</h2>

      <p>YOUR BOOKING ID</p>

      <h1>{bookingId}</h1>

      <hr />

      <h3>Ride Summary</h3>

      <p>Pickup: {pickup}</p>

      <p>Drop: {drop}</p>

      <p>Distance: {distance} KM</p>

      <h2>Total Fare: ₹{fare}</h2>

      <p>Your Ride Booking has been confirmed.</p>

      <button onClick={onBookAnother}>
        Book Another Ride
      </button>

    </div>
  );
}

export default BookingConfirmation;
