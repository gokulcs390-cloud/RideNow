
import { useState } from "react";
import RideCard from "./RideCard";
import RideModal from "./RideModal";

function RideOptions({ onRideSelected }) {

  const [selectedRide, setSelectedRide] = useState("");
  const [selectedPrice, setSelectedPrice] = useState(0);
  const [confirmedRide, setConfirmedRide] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Select Ride
  function handleSelectRide(ride, price) {
    if (confirmedRide?.name === ride) {
      return;
    }

    setSelectedRide(ride);
    setSelectedPrice(price);
    setShowModal(true);
  }

  // Confirm Ride
  function handleConfirmRide() {

    const rideDetails = {
      name: selectedRide,
      price: selectedPrice
    };

    setConfirmedRide(rideDetails);

    onRideSelected(rideDetails);

    setShowModal(false);
  }

  // Cancel Ride
  function handleCancelRide() {
    setShowModal(false);
    setSelectedRide("");
    setSelectedPrice(0);
  }

  // Change Ride
  function handleChangeRide() {
    setConfirmedRide(null);
    setSelectedRide("");
    setSelectedPrice(0);

    onRideSelected(null);
  }

  return (
    <div className="ride-options-container">

      <h1>Choose Your Ride</h1>
      <p>Select your preferred ride</p>

      <div className="ride-options-grid">

        <RideCard
          title="Bike Ride 🏍️"
          price={50}
          description="Fast and affordable ride"
          selected={confirmedRide?.name === "Bike"}
          onSelect={() => handleSelectRide("Bike", 50)}
        />

        <RideCard
          title="Auto Ride 🛺"
          price={100}
          description="Comfortable city travel"
          selected={confirmedRide?.name === "Auto"}
          onSelect={() => handleSelectRide("Auto", 100)}
        />

        <RideCard
          title="Car Ride 🚗"
          price={200}
          description="Comfortable family travel"
          selected={confirmedRide?.name === "Car"}
          onSelect={() => handleSelectRide("Car", 200)}
        />

      </div>

      {confirmedRide && (
        <div className="confirmed-ride-details">

          <h2>Your Selected Ride</h2>

          <p>Ride Type: {confirmedRide.name}</p>

          <p>Ride Price: ₹{confirmedRide.price}</p>

          <button onClick={handleChangeRide}>
            Change Ride
          </button>

        </div>
      )}

      {showModal && (
        <RideModal
          ride={selectedRide}
          onConfirm={handleConfirmRide}
          onCancel={handleCancelRide}
        />
      )}

    </div>
  );
}

export default RideOptions;
