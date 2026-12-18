
function RideCard({ title, price, description, onSelect, selected }) {
  return (
    <div
      className={`ride-option-card ${
        selected ? "selected-ride-card" : ""
      }`}
    >
      {selected && (
        <span className="selected-badge">Selected</span>
      )}

      <h2>{title}</h2>

      <p>{description}</p>

      <h3>₹{price}</h3>

      <button
        onClick={onSelect}
        disabled={selected}
      >
        {selected ? "Already Selected" : "Select Ride"}
      </button>
    </div>
  );
}

export default RideCard;
