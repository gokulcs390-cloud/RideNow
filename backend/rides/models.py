
from django.db import models
from django.contrib.auth.models import User


class Ride(models.Model):

    # Customer who booked the ride
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="booked_rides"
    )

    # Driver assigned to this ride
    driver = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_rides"
    )

    pickup_location = models.CharField(max_length=200)
    drop_location = models.CharField(max_length=200)

    # Day 71 - Pickup and Drop GPS Coordinates
    pickup_latitude = models.FloatField(
        null=True,
        blank=True
    )

    pickup_longitude = models.FloatField(
        null=True,
        blank=True
    )

    drop_latitude = models.FloatField(
        null=True,
        blank=True
    )

    drop_longitude = models.FloatField(
        null=True,
        blank=True
    )

    distance = models.FloatField()
    fare = models.FloatField()
    status = models.CharField(max_length=50, default="Pending")

    # Vehicle Details
    vehicle_type = models.CharField(
        max_length=50,
        null=True,
        blank=True
    )

    base_fare = models.FloatField(
        null=True,
        blank=True
    )

    # Booking Date and Time
    created_at = models.DateTimeField(
        auto_now_add=True,
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.pickup_location} to {self.drop_location}"


# =====================================
# DAY 70 - DRIVER RIDE REJECTION
# =====================================

class RideRejection(models.Model):

    ride = models.ForeignKey(
        Ride,
        on_delete=models.CASCADE,
        related_name="rejections"
    )

    driver = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="ride_rejections"
    )

    rejected_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['ride', 'driver'],
                name='unique_driver_ride_rejection'
            )
        ]

        ordering = ['-rejected_at']

    def __str__(self):
        return f"Driver {self.driver_id} rejected Ride {self.ride_id}"
