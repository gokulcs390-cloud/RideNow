
from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):

    ROLE_CHOICES = [
        ('customer', 'Customer'),
        ('driver', 'Driver'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    username = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=15, blank=True)

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='customer'
    )

    def __str__(self):
        return self.username


# Day 66 - Driver Vehicle Details Model
# Day 68 - Driver Availability Toggle
class Vehicle(models.Model):

    VEHICLE_CHOICES = [
        ('Bike', 'Bike'),
        ('Auto', 'Auto'),
        ('Car', 'Car'),
    ]

    driver = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='vehicle'
    )

    vehicle_type = models.CharField(
        max_length=20,
        choices=VEHICLE_CHOICES
    )

    vehicle_number = models.CharField(
        max_length=20,
        unique=True
    )

    license_number = models.CharField(
        max_length=30,
        unique=True
    )

    # Day 68 - Driver Online / Offline Status
    is_available = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.driver.username} - {self.vehicle_number}"


# Day 67 - Driver Document Model
class DriverDocument(models.Model):

    DOCUMENT_CHOICES = [
        ('license', 'Driving License'),
        ('rc', 'Vehicle RC'),
        ('insurance', 'Vehicle Insurance'),
    ]

    driver = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='driver_documents'
    )

    document_type = models.CharField(
        max_length=20,
        choices=DOCUMENT_CHOICES
    )

    document_file = models.FileField(
        upload_to='driver_documents/'
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.driver.username} - {self.document_type}"
