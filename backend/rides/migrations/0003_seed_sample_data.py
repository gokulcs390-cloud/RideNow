
from django.db import migrations


def create_sample_rides(apps, schema_editor):

    Ride = apps.get_model("rides", "Ride")

    sample_rides = [
        {
            "pickup_location": "Coimbatore Railway Station",
            "drop_location": "Gandhipuram",
            "distance": 4,
            "fare": 60,
            "status": "Pending",
        },
        {
            "pickup_location": "Salem New Bus Stand",
            "drop_location": "Attur",
            "distance": 10,
            "fare": 120,
            "status": "Completed",
        },
    ]

    for ride_data in sample_rides:

        existing_ride = Ride.objects.filter(
            pickup_location=ride_data["pickup_location"],
            drop_location=ride_data["drop_location"],
            distance=ride_data["distance"],
            fare=ride_data["fare"],
            status=ride_data["status"],
            user_id=None,
        ).exists()

        if not existing_ride:
            Ride.objects.create(
                **ride_data,
                user_id=None
            )


class Migration(migrations.Migration):

    dependencies = [
        ("rides", "0002_ride_user"),
    ]

    operations = [
        migrations.RunPython(create_sample_rides),
    ]

