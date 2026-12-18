
export async function createBooking(bookingData) {
  try {
    // Simulate server response time
    await new Promise((resolve) => {
      setTimeout(resolve, 1000);
    });

    // Return booking data
    return {
      ...bookingData,
      success: true
    };

  } catch (error) {
    throw new Error("Booking creation failed");
  }
}
