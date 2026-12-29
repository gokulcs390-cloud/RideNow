
from django.db import transaction

from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.models import UserProfile, Vehicle

from .models import Ride, RideRejection
from .serializers import RideSerializer


def driver_error(message, status_code):
    return Response(
        {
            "success": False,
            "message": message,
            "errors": {
                "detail": message
            }
        },
        status=status_code
    )


# =====================================
# DAY 70 - DRIVER ACCEPT RIDE API
# =====================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def driver_accept_ride(request, ride_id):

    is_driver = UserProfile.objects.filter(
        user=request.user,
        role='driver'
    ).exists()

    if not is_driver:
        return driver_error(
            "Only registered drivers can accept rides.",
            403
        )

    try:
        vehicle = Vehicle.objects.get(
            driver=request.user
        )
    except Vehicle.DoesNotExist:
        return driver_error(
            "Please register your vehicle first.",
            404
        )

    if not vehicle.is_available:
        return driver_error(
            "You must be Online to accept a ride.",
            400
        )

    try:
        with transaction.atomic():

            ride = Ride.objects.select_for_update().get(
                id=ride_id
            )

            if ride.status != "Pending" or ride.driver_id is not None:
                return driver_error(
                    "This ride has already been accepted or is unavailable.",
                    409
                )

            if ride.vehicle_type != vehicle.vehicle_type:
                return driver_error(
                    "Your vehicle type does not match this ride.",
                    400
                )

            already_rejected = RideRejection.objects.filter(
                ride=ride,
                driver=request.user
            ).exists()

            if already_rejected:
                return driver_error(
                    "You have already rejected this ride.",
                    400
                )

            ride.driver = request.user
            ride.status = "Accepted"

            ride.save(
                update_fields=['driver', 'status']
            )

        serializer = RideSerializer(ride)

        return Response(
            {
                "success": True,
                "message": "Ride accepted successfully!",
                "ride": serializer.data
            },
            status=200
        )

    except Ride.DoesNotExist:
        return driver_error(
            "Ride not found.",
            404
        )


# =====================================
# DAY 70 - DRIVER REJECT RIDE API
# =====================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def driver_reject_ride(request, ride_id):

    is_driver = UserProfile.objects.filter(
        user=request.user,
        role='driver'
    ).exists()

    if not is_driver:
        return driver_error(
            "Only registered drivers can reject rides.",
            403
        )

    try:
        vehicle = Vehicle.objects.get(
            driver=request.user
        )
    except Vehicle.DoesNotExist:
        return driver_error(
            "Please register your vehicle first.",
            404
        )

    if not vehicle.is_available:
        return driver_error(
            "You must be Online to reject a ride.",
            400
        )

    try:
        with transaction.atomic():

            ride = Ride.objects.select_for_update().get(
                id=ride_id
            )

            if ride.status != "Pending" or ride.driver_id is not None:
                return driver_error(
                    "This ride is no longer available.",
                    409
                )

            if ride.vehicle_type != vehicle.vehicle_type:
                return driver_error(
                    "Your vehicle type does not match this ride.",
                    400
                )

            rejection, created = RideRejection.objects.get_or_create(
                ride=ride,
                driver=request.user
            )

            if not created:
                return driver_error(
                    "You have already rejected this ride.",
                    400
                )

        return Response(
            {
                "success": True,
                "message": "Ride rejected successfully.",
                "ride_id": ride.id,
                "status": ride.status
            },
            status=200
        )

    except Ride.DoesNotExist:
        return driver_error(
            "Ride not found.",
            404
        )
