import { useState } from "react";
import BookingDetails from "../components/BookingDetails";

function RideHistory({
  bookings,
  onCancelBooking,
  onDeleteBooking,
  onCompleteBooking,
  pagination,
  currentPage,
  onPageChange,
  activeStatus,
  onStatusChange,
  ordering,
  onOrderingChange
}) {
  const [searchId, setSearchId] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Search booking using Booking ID
  const searchBooking = () => {
    const result = bookings.find(
      (ride) =>
        ride.bookingId.toLowerCase() ===
        searchId.trim().toLowerCase()
    );

    setSearchResult(result || null);
    setSearchAttempted(true);
  };

  // Display individual booking
  const renderBooking = (ride) => (
    <div className="ride-card" key={ride.bookingId}>
      <h3>
        {ride.pickup} → {ride.drop}
      </h3>

      <p>Booking ID: {ride.bookingId}</p>

      <p>
        Booking Date: {ride.bookingDate || "Not Available"}
      </p>

      <p>
        Booking Time: {ride.bookingTime || "Not Available"}
      </p>

      <p>
        Vehicle Type: {ride.vehicle || "Not Available"}
      </p>

      <p>Distance: {ride.distance} KM</p>

      <p>
        Base Fare: ₹{ride.baseFare ?? "Not Available"}
      </p>

      <p>Total Fare: ₹{ride.fare}</p>

      <p>Status: {ride.status}</p>

      <button onClick={() => setSelectedBooking(ride)}>
        View Details
      </button>

      {ride.status === "Pending" && (
        <button
          onClick={() => onCompleteBooking(ride.bookingId)}
        >
          Complete Ride
        </button>
      )}

      {ride.status === "Pending" && (
        <button
          onClick={() => onCancelBooking(ride.bookingId)}
        >
          Cancel Booking
        </button>
      )}

      <button
        onClick={() => {
          const confirmed = window.confirm(
            "Are you sure you want to delete this booking?"
          );

          if (confirmed) {
            onDeleteBooking(ride.bookingId);

            if (searchResult?.bookingId === ride.bookingId) {
              setSearchResult(null);
              setSearchAttempted(false);
              setSearchId("");
            }
          }
        }}
      >
        Delete Booking
      </button>
    </div>
  );

  // Open booking details
  if (selectedBooking) {
    return (
      <BookingDetails
        booking={selectedBooking}
        onBack={() => setSelectedBooking(null)}
      />
    );
  }

  // Search result or current backend page rides
  const displayedRides = searchAttempted
    ? searchResult
      ? [searchResult]
      : []
    : bookings;

  // Calculate total pages
  const totalPages = Math.ceil(
    (pagination?.count || 0) / 5
  );

  return (
    <div className="ride-history-container">
      <h1>My Ride History</h1>
      <p>View all your previous rides</p>

      {/* Booking Search */}
      <div className="booking-search">
        <h2>Search Your Booking</h2>

        <input
          type="text"
          placeholder="Enter Booking ID (Example: RN1006)"
          value={searchId}
          onChange={(e) => {
            setSearchId(e.target.value);
            setSearchAttempted(false);
            setSearchResult(null);
          }}
        />

        <button onClick={searchBooking}>
          Search Booking
        </button>
      </div>

      {searchAttempted && searchResult && (
        <h3>Booking Found!</h3>
      )}

      {searchAttempted && !searchResult && (
        <p>No Booking Found. Please check your Booking ID.</p>
      )}

      {/* Status Filters and Ordering */}
      {!searchAttempted && (
        <>
          <div className="ride-filter-buttons">
            {["All", "Completed", "Cancelled", "Pending"].map(
              (status) => (
                <button
                  key={status}
                  onClick={() => onStatusChange(status)}
                  disabled={activeStatus === status}
                >
                  {status}
                </button>
              )
            )}
          </div>

          {/* Ordering */}
          <div className="ride-ordering">
            <label htmlFor="ride-ordering">
              Sort Rides:
            </label>

            <select
              id="ride-ordering"
              value={ordering}
              onChange={(e) => onOrderingChange(e.target.value)}
            >
              <option value="-created_at">
                Newest First
              </option>

              <option value="created_at">
                Oldest First
              </option>

              <option value="fare">
                Lowest Fare
              </option>

              <option value="-fare">
                Highest Fare
              </option>

              <option value="distance">
                Shortest Distance
              </option>

              <option value="-distance">
                Longest Distance
              </option>
            </select>
          </div>
        </>
      )}

      {/* Booking List */}
      <div className="ride-list">
        {displayedRides.length > 0 ? (
          displayedRides.map((ride) => renderBooking(ride))
        ) : (
          <p>No Rides Found</p>
        )}
      </div>

      {/* Pagination */}
      {!searchAttempted && pagination?.count > 0 && (
        <div className="ride-pagination">
          <p>
            Total Rides: {pagination.count}
          </p>

          <p>
            Page {currentPage} of {totalPages}
          </p>

          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!pagination.previous}
          >
            Previous
          </button>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!pagination.next}
          >
            Next
          </button>
        </div>
      )}

      {/* Show All Rides */}
      {searchAttempted && (
        <button
          onClick={() => {
            setSearchId("");
            setSearchResult(null);
            setSearchAttempted(false);
          }}
        >
          Show All Rides
        </button>
      )}
    </div>
  );
}

export default RideHistory;