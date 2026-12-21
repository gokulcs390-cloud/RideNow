
import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User

from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.response import Response
from rest_framework.permissions import (
    IsAuthenticated,
    IsAdminUser,
)

from .serializers import RideSerializer
from .models import Ride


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

        return JsonResponse(
            {"error": "Ride not found"},
            status=404
        )


# Create new ride using POST (Legacy API)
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

            return JsonResponse(
                {"error": "Invalid ride data"},
                status=400
            )

    return JsonResponse(
        {"error": "Only POST method allowed"},
        status=405
    )


# Update existing ride using PUT (Legacy API)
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

            return JsonResponse(
                {"error": "Ride not found"},
                status=404
            )

        except (
            json.JSONDecodeError,
            KeyError,
            TypeError,
            ValueError
        ):

            return JsonResponse(
                {"error": "Invalid ride data"},
                status=400
            )

    return JsonResponse(
        {"error": "Only PUT method allowed"},
        status=405
    )


# Delete existing ride using DELETE (Legacy API)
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

            return JsonResponse(
                {"error": "Ride not found"},
                status=404
            )

    return JsonResponse(
        {"error": "Only DELETE method allowed"},
        status=405
    )


# DRF - Get logged-in user's rides and create new ride
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def ride_api_list(request):

    if request.method == 'GET':

        # Query Optimization
        rides = Ride.objects.filter(
            user=request.user
        ).select_related('user')

        serializer = RideSerializer(
            rides,
            many=True
        )

        return Response(serializer.data, status=200)

    serializer = RideSerializer(data=request.data)

    if serializer.is_valid():

        serializer.save(user=request.user)

        return Response(
            serializer.data,
            status=201
        )

    return Response(
        serializer.errors,
        status=400
    )


# DRF - Update logged-in user's ride
@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def ride_api_detail(request, ride_id):

    try:

        ride = Ride.objects.select_related(
            'user'
        ).get(
            id=ride_id,
            user=request.user
        )

    except Ride.DoesNotExist:

        return Response(
            {"error": "Ride not found"},
            status=404
        )

    serializer = RideSerializer(
        ride,
        data=request.data,
        partial=(request.method == 'PATCH')
    )

    if serializer.is_valid():

        serializer.save()

        return Response(
            serializer.data,
            status=200
        )

    return Response(
        serializer.errors,
        status=400
    )


# DRF - Delete logged-in user's ride
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def ride_api_delete(request, ride_id):

    try:

        ride = Ride.objects.get(
            id=ride_id,
            user=request.user
        )

    except Ride.DoesNotExist:

        return Response(
            {"error": "Ride not found"},
            status=404
        )

    ride.delete()

    return Response(
        {"message": "Ride deleted successfully"},
        status=200
    )


# Admin Dashboard Statistics API
@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard_statistics(request):

    total_users = User.objects.count()

    # Query Optimization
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
