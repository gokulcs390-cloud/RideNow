
from django.db import models
from django.contrib.auth.models import User


class Ride(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    pickup_location = models.CharField(max_length=200)
    drop_location = models.CharField(max_length=200)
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
