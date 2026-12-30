
from decimal import Decimal, InvalidOperation

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.models import UserProfile
from .fare_service import calculate_ride_fare


# Day 80 - Fare Estimate API
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def fare_estimate(request):

    # Only registered customers can estimate fares
    is_customer = UserProfile.objects.filter(
        user=request.user,
        role='customer'
    ).exists()

    if not is_customer:
        return Response({
            "success": False,
            "message": "Only registered customers can estimate ride fares."
        }, status=403)

    vehicle_type = request.data.get('vehicle_type')
    distance_km = request.data.get('distance_km')
    duration_minutes = request.data.get('duration_minutes')

    if not vehicle_type or distance_km is None or duration_minutes is None:
        return Response({
            "success": False,
            "message": "Vehicle type, distance and duration are required."
        }, status=400)

    try:
        distance = Decimal(str(distance_km))
        duration = Decimal(str(duration_minutes))

        if not distance.is_finite() or not duration.is_finite():
            raise InvalidOperation

        fare_details = calculate_ride_fare(
            vehicle_type=vehicle_type,
            distance_km=distance,
            duration_minutes=duration
        )

    except (ValueError, InvalidOperation, TypeError):
        return Response({
            "success": False,
            "message": "Invalid vehicle type, distance or duration."
        }, status=400)

    return Response({
        "success": True,
        "message": "Fare estimated successfully.",
        "fare_details": {
            "vehicle_type": vehicle_type,
            "distance_km": float(distance),
            "duration_minutes": float(duration),
            "base_fare": float(fare_details['base_fare']),
            "distance_charge": float(fare_details['distance_charge']),
            "time_charge": float(fare_details['time_charge']),
            "customer_fare": float(fare_details['customer_fare']),
            "ridenow_commission": float(fare_details['ridenow_commission']),
            "driver_earnings": float(fare_details['driver_earnings'])
        }
    }, status=200)
