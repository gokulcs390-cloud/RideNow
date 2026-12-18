
function RideModal({ ride, onConfirm, onCancel }) {
  if (!ride) {
    return null;
  }

  return (
    <div className="ride-modal-overlay">
      <div className="ride-modal">
        <h2>Confirm Your Ride</h2>

        <p>Are you sure you want to select this ride?</p>

        <h3>{ride} Ride</h3>

        <div className="ride-modal-buttons">
          <button onClick={onCancel}>
            Cancel
          </button>

          <button onClick={onConfirm}>
            Confirm Ride
          </button>
        </div>
      </div>
    </div>
  );
}

export default RideModal;
