
import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User
from django.db.models import Q

from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.response import Response
from rest_framework.permissions import (
    IsAuthenticated,
    IsAdminUser,
)

from accounts.models import UserProfile, Vehicle

from .serializers import RideSerializer
from .models import Ride, RideRejection
from .pagination import RidePagination


# =====================================
# CONSISTENT ERROR RESPONSE HELPERS
# =====================================

def api_error_response(message, status_code):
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


def legacy_error_response(message, status_code):
    return JsonResponse(
        {
            "success": False,
            "message": message,
            "errors": {
                "detail": message
            }
        },
        status=status_code
    )


# Home API
def home(request):
    data = {
        "app": "RideNow",
        "message": "Welcome to RideNow",
        "status": "success"
    }
    return JsonResponse(data)


# Get all rides (Legacy API)
def ride_list(request):
    rides = Ride.objects.all()
    data = []

    for ride in rides:
        data.append({
            "id": ride.id,
            "pickup_location": ride.pickup_location,
            "drop_location": ride.drop_location,
            "distance": ride.distance,
            "fare": ride.fare,
            "status": ride.status
        })

    return JsonResponse(data, safe=False)


# Get single ride (Legacy API)
def ride_detail(request, ride_id):
    try:
        ride = Ride.objects.get(id=ride_id)

        data = {
            "id": ride.id,
            "pickup_location": ride.pickup_location,
            "drop_location": ride.drop_location,
            "distance": ride.distance,
            "fare": ride.fare,
            "status": ride.status
        }

        return JsonResponse(data)

    except Ride.DoesNotExist:
        return legacy_error_response(
            "Ride not found",
            404
        )


# Create new ride (Legacy API)
@csrf_exempt
def create_ride(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            ride = Ride.objects.create(
                pickup_location=data["pickup_location"],
                drop_location=data["drop_location"],
                distance=data["distance"],
                fare=data["fare"]
            )

            return JsonResponse({
                "message": "Ride created successfully",
                "ride_id": ride.id
            }, status=201)

        except (
            json.JSONDecodeError,
            KeyError,
            TypeError,
            ValueError
        ):
            return legacy_error_response(
                "Invalid ride data",
                400
            )

    return legacy_error_response(
        "Only POST method allowed",
        405
    )


# Update existing ride (Legacy API)
@csrf_exempt
def update_ride(request, ride_id):
    if request.method == "PUT":
        try:
            ride = Ride.objects.get(id=ride_id)
            data = json.loads(request.body)

            ride.pickup_location = data["pickup_location"]
            ride.drop_location = data["drop_location"]
            ride.distance = data["distance"]
            ride.fare = data["fare"]

            ride.save()

            return JsonResponse({
                "message": "Ride updated successfully",
                "ride_id": ride.id
            })

        except Ride.DoesNotExist:
            return legacy_error_response(
                "Ride not found",
                404
            )

        except (
            json.JSONDecodeError,
            KeyError,
            TypeError,
            ValueError
        ):
            return legacy_error_response(
                "Invalid ride data",
                400
            )

    return legacy_error_response(
        "Only PUT method allowed",
        405
    )


# Delete existing ride (Legacy API)
@csrf_exempt
def delete_ride(request, ride_id):
    if request.method == "DELETE":
        try:
            ride = Ride.objects.get(id=ride_id)
            ride.delete()

            return JsonResponse({
                "message": "Ride deleted successfully",
                "ride_id": ride_id
            })

        except Ride.DoesNotExist:
            return legacy_error_response(
                "Ride not found",
                404
            )

    return legacy_error_response(
        "Only DELETE method allowed",
        405
    )


# Customer - View own rides and create bookings
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def ride_api_list(request):

    is_customer = UserProfile.objects.filter(
        user=request.user,
        role='customer'
    ).exists()

    if not is_customer:
        return api_error_response(
            "Only registered customers can access booking API.",
            403
        )

    if request.method == 'GET':

        rides = Ride.objects.filter(
            user=request.user
        ).select_related('user')

        status = request.query_params.get('status')

        allowed_statuses = [
            'Pending',
            'Completed',
            'Cancelled'
        ]

        if status:
            if status not in allowed_statuses:
                return api_error_response(
                    "Invalid ride status.",
                    400
                )

            rides = rides.filter(status=status)

        ordering = request.query_params.get(
            'ordering',
            '-created_at'
        )

        allowed_ordering = [
            'created_at',
            '-created_at',
            'fare',
            '-fare',
            'distance',
            '-distance'
        ]

        if ordering not in allowed_ordering:
            return api_error_response(
                "Invalid ordering field.",
                400
            )

        rides = rides.order_by(ordering)

        paginator = RidePagination()

        paginated_rides = paginator.paginate_queryset(
            rides,
            request
        )

        serializer = RideSerializer(
            paginated_rides,
            many=True
        )

        return paginator.get_paginated_response(
            serializer.data
        )

    serializer = RideSerializer(data=request.data)

    serializer.is_valid(raise_exception=True)

    serializer.save(user=request.user)

    return Response(
        serializer.data,
        status=201
    )


# Customer - View and update own ride only
@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def ride_api_detail(request, ride_id):

    is_customer = UserProfile.objects.filter(
        user=request.user,
        role='customer'
    ).exists()

    if not is_customer:
        return api_error_response(
            "Only registered customers can access booking details.",
            403
        )

    try:
        ride = Ride.objects.select_related('user').get(
            id=ride_id,
            user=request.user
        )

    except Ride.DoesNotExist:
        return api_error_response(
            "Ride not found",
            404
        )

    if request.method == 'GET':
        serializer = RideSerializer(ride)

        return Response(
            serializer.data,
            status=200
        )

    requested_status = request.data.get('status')

    if (
        requested_status is not None
        and requested_status != ride.status
    ):

        if not (
            ride.status == "Pending"
            and requested_status == "Completed"
        ):
            return api_error_response(
                "Invalid ride status change. Only Pending rides can be completed here. Use the cancellation endpoint to cancel a booking.",
                400
            )

    serializer = RideSerializer(
        ride,
        data=request.data,
        partial=(request.method == 'PATCH')
    )

    serializer.is_valid(raise_exception=True)

    serializer.save()

    return Response(
        serializer.data,
        status=200
    )


# Customer - Delete own ride only
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def ride_api_delete(request, ride_id):

    is_customer = UserProfile.objects.filter(
        user=request.user,
        role='customer'
    ).exists()

    if not is_customer:
        return api_error_response(
            "Only registered customers can delete bookings.",
            403
        )

    try:
        ride = Ride.objects.get(
            id=ride_id,
            user=request.user
        )

    except Ride.DoesNotExist:
        return api_error_response(
            "Ride not found",
            404
        )

    ride.delete()

    return Response(
        {"message": "Ride deleted successfully"},
        status=200
    )


# =====================================
# DAY 49 - CUSTOMER RIDE CANCELLATION
# =====================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_ride(request, ride_id):

    is_customer = UserProfile.objects.filter(
        user=request.user,
        role='customer'
    ).exists()

    if not is_customer:
        return api_error_response(
            "Only registered customers can cancel bookings.",
            403
        )

    try:
        ride = Ride.objects.get(
            id=ride_id,
            user=request.user
        )

    except Ride.DoesNotExist:
        return api_error_response(
            "Ride not found",
            404
        )

    if ride.status != "Pending":
        return api_error_response(
            f"Cannot cancel a ride with status '{ride.status}'. Only Pending rides can be cancelled.",
            400
        )

    ride.status = "Cancelled"
    ride.save(update_fields=['status'])

    serializer = RideSerializer(ride)

    return Response(
        {
            "message": "Ride cancelled successfully.",
            "ride": serializer.data
        },
        status=200
    )


# Admin Dashboard Statistics API
@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard_statistics(request):

    total_users = User.objects.count()
    total_rides = Ride.objects.count()

    pending_rides = Ride.objects.filter(
        status="Pending"
    ).count()

    completed_rides = Ride.objects.filter(
        status="Completed"
    ).count()

    cancelled_rides = Ride.objects.filter(
        status="Cancelled"
    ).count()

    data = {
        "total_users": total_users,
        "total_rides": total_rides,
        "pending_rides": pending_rides,
        "completed_rides": completed_rides,
        "cancelled_rides": cancelled_rides
    }

    return Response(data)


# Admin-only Driver Assignment API
@api_view(['POST'])
@permission_classes([IsAdminUser])
def assign_driver(request, ride_id):

    driver_id = request.data.get('driver_id')

    if not driver_id:
        return api_error_response(
            "Driver ID is required",
            400
        )

    try:
        ride = Ride.objects.get(id=ride_id)

    except Ride.DoesNotExist:
        return api_error_response(
            "Ride not found",
            404
        )

    try:
        driver_profile = UserProfile.objects.select_related(
            'user'
        ).get(
            user_id=driver_id,
            role='driver'
        )

    except UserProfile.DoesNotExist:
        return api_error_response(
            "Invalid driver ID. User is not a registered driver.",
            400
        )

    ride.driver = driver_profile.user
    ride.save(update_fields=['driver'])

    return Response(
        {
            "message": "Driver assigned successfully",
            "ride_id": ride.id,
            "customer_id": ride.user_id,
            "driver_id": ride.driver_id,
            "driver_username": driver_profile.user.username
        },
        status=200
    )


# Driver - View assigned rides only
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def driver_assigned_rides(request):

    try:
        profile = UserProfile.objects.get(
            user=request.user,
            role='driver'
        )

    except UserProfile.DoesNotExist:
        return api_error_response(
            "Only registered drivers can access assigned rides.",
            403
        )

    rides = Ride.objects.filter(
        driver=profile.user
    ).select_related(
        'user',
        'driver'
    ).order_by('-created_at')

    serializer = RideSerializer(
        rides,
        many=True
    )

    return Response(
        serializer.data,
        status=200
    )


# Admin - Search Registered Drivers
@api_view(['GET'])
@permission_classes([IsAdminUser])
def search_drivers(request):

    search_query = request.query_params.get(
        'search',
        ''
    ).strip()

    drivers = UserProfile.objects.filter(
        role='driver'
    ).select_related('user')

    if search_query:
        drivers = drivers.filter(
            Q(username__icontains=search_query) |
            Q(email__icontains=search_query) |
            Q(phone__icontains=search_query) |
            Q(user__username__icontains=search_query) |
            Q(user__email__icontains=search_query)
        )

    data = []

    for driver in drivers:
        data.append({
            "id": driver.user_id,
            "username": driver.username,
            "email": driver.email,
            "phone": driver.phone
        })

    return Response(data, status=200)


# =====================================
# DAY 69 + DAY 70 - DRIVER INCOMING REQUESTS API
# =====================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def driver_incoming_requests(request):

    try:
        profile = UserProfile.objects.get(
            user=request.user,
            role='driver'
        )

    except UserProfile.DoesNotExist:
        return api_error_response(
            "Only registered drivers can view incoming requests.",
            403
        )

    try:
        vehicle = Vehicle.objects.get(
            driver=request.user
        )

    except Vehicle.DoesNotExist:
        return api_error_response(
            "Please register your vehicle first.",
            404
        )

    if not vehicle.is_available:
        return Response(
            {
                "message": "You are Offline. Go Online to view incoming requests.",
                "requests": []
            },
            status=200
        )

    rides = Ride.objects.filter(
        status="Pending",
        driver__isnull=True,
        vehicle_type=vehicle.vehicle_type
    ).exclude(
        rejections__driver=request.user
    ).select_related(
        'user'
    ).order_by('-created_at')

    serializer = RideSerializer(
        rides,
        many=True
    )

    return Response(
        {
            "message": "Incoming ride requests retrieved successfully.",
            "count": rides.count(),
            "requests": serializer.data
        },
        status=200
    )
