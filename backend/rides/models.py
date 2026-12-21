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

    def __str__(self):
        return f"{self.pickup_location} to {self.drop_location}"