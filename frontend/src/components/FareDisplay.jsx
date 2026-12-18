
function FareDisplay({ pickup, drop, distance, fare }) {
  const baseFare = 30;
  const distanceFare = fare - baseFare;

  return (
    <div className="fare-display">

      <h2>Ride Fare Details</h2>

      <p>Pickup: {pickup}</p>
      <p>Drop: {drop}</p>
      <p>Distance: {distance} KM</p>

      <p>Base Fare: ₹{baseFare}</p>

      <p>Distance Fare: ₹{distanceFare}</p>

      <h3>Total Fare: ₹{fare}</h3>

    </div>
  );
}

export default FareDisplay;
