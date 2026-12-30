
import math
import requests

from django.conf import settings

from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


GEOAPIFY_AUTOCOMPLETE_URL = (
    "https://api.geoapify.com/v1/geocode/autocomplete"
)

GEOAPIFY_GEOCODING_URL = (
    "https://api.geoapify.com/v1/geocode/search"
)

GEOAPIFY_REVERSE_URL = (
    "https://api.geoapify.com/v1/geocode/reverse"
)

# Day 78 - Routing API
GEOAPIFY_ROUTING_URL = (
    "https://api.geoapify.com/v1/routing"
)


# Day 76 - Places Autocomplete
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def place_autocomplete(request):

    query = request.query_params.get('q', '').strip()

    if len(query) < 3:
        return Response({
            "success": False,
            "message": "Enter at least 3 characters.",
            "results": []
        }, status=400)

    if len(query) > 200:
        return Response({
            "success": False,
            "message": "Search query is too long.",
            "results": []
        }, status=400)

    api_key = settings.GEOAPIFY_API_KEY

    if not api_key:
        return Response({
            "success": False,
            "message": "Places API is not configured.",
            "results": []
        }, status=503)

    params = {
        "text": query,
        "format": "geojson",
        "limit": 5,
        "lang": "en",
        "filter": "countrycode:in",
        "apiKey": api_key,
    }

    latitude = request.query_params.get('lat')
    longitude = request.query_params.get('lon')

    if latitude is not None and longitude is not None:
        try:
            latitude = float(latitude)
            longitude = float(longitude)

            if not (-90 <= latitude <= 90):
                raise ValueError

            if not (-180 <= longitude <= 180):
                raise ValueError

            params["bias"] = (
                f"proximity:{longitude},{latitude}"
            )

        except (ValueError, TypeError):
            return Response({
                "success": False,
                "message": "Invalid location coordinates.",
                "results": []
            }, status=400)

    try:
        response = requests.get(
            GEOAPIFY_AUTOCOMPLETE_URL,
            params=params,
            timeout=10
        )

        response.raise_for_status()

        data = response.json()
        results = []

        for feature in data.get('features', []):

            properties = feature.get('properties', {})

            latitude = properties.get('lat')
            longitude = properties.get('lon')

            if latitude is None or longitude is None:
                continue

            results.append({
                "id": str(properties.get('place_id', '')),
                "name": (
                    properties.get('name')
                    or properties.get('address_line1')
                    or properties.get('formatted', '')
                ),
                "address": properties.get('formatted', ''),
                "latitude": float(latitude),
                "longitude": float(longitude),
            })

        return Response({
            "success": True,
            "count": len(results),
            "results": results
        }, status=200)

    except requests.RequestException:
        return Response({
            "success": False,
            "message": "Unable to search places right now.",
            "results": []
        }, status=502)

    except (ValueError, TypeError):
        return Response({
            "success": False,
            "message": "Invalid response from Places API.",
            "results": []
        }, status=502)


# Day 77 - Geocoding
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def geocode_address(request):

    address = request.query_params.get(
        'address', ''
    ).strip()

    if len(address) < 3:
        return Response({
            "success": False,
            "message": "Enter a valid address."
        }, status=400)

    if len(address) > 200:
        return Response({
            "success": False,
            "message": "Address is too long."
        }, status=400)

    api_key = settings.GEOAPIFY_API_KEY

    if not api_key:
        return Response({
            "success": False,
            "message": "Geocoding API is not configured."
        }, status=503)

    params = {
        "text": address,
        "format": "json",
        "limit": 5,
        "filter": "countrycode:in",
        "apiKey": api_key,
    }

    try:
        response = requests.get(
            GEOAPIFY_GEOCODING_URL,
            params=params,
            timeout=10
        )

        response.raise_for_status()

        data = response.json()
        results = []

        for place in data.get('results', []):

            latitude = place.get('lat')
            longitude = place.get('lon')

            if latitude is None or longitude is None:
                continue

            results.append({
                "address": place.get('formatted', ''),
                "latitude": float(latitude),
                "longitude": float(longitude),
            })

        return Response({
            "success": True,
            "count": len(results),
            "results": results
        }, status=200)

    except requests.RequestException:
        return Response({
            "success": False,
            "message": "Unable to convert address right now."
        }, status=502)

    except (ValueError, TypeError):
        return Response({
            "success": False,
            "message": "Invalid response from Geocoding API."
        }, status=502)


# Day 77 - Reverse Geocoding
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def reverse_geocode(request):

    latitude = request.query_params.get('lat')
    longitude = request.query_params.get('lon')

    try:
        latitude = float(latitude)
        longitude = float(longitude)

        if not (-90 <= latitude <= 90):
            raise ValueError

        if not (-180 <= longitude <= 180):
            raise ValueError

    except (ValueError, TypeError):
        return Response({
            "success": False,
            "message": "Valid latitude and longitude are required."
        }, status=400)

    api_key = settings.GEOAPIFY_API_KEY

    if not api_key:
        return Response({
            "success": False,
            "message": "Geocoding API is not configured."
        }, status=503)

    params = {
        "lat": latitude,
        "lon": longitude,
        "format": "json",
        "apiKey": api_key,
    }

    try:
        response = requests.get(
            GEOAPIFY_REVERSE_URL,
            params=params,
            timeout=10
        )

        response.raise_for_status()

        data = response.json()
        results = data.get('results', [])

        if not results:
            return Response({
                "success": False,
                "message": "No address found for these coordinates."
            }, status=404)

        place = results[0]

        return Response({
            "success": True,
            "address": place.get('formatted', ''),
            "latitude": latitude,
            "longitude": longitude
        }, status=200)

    except requests.RequestException:
        return Response({
            "success": False,
            "message": "Unable to find address right now."
        }, status=502)

    except (ValueError, TypeError):
        return Response({
            "success": False,
            "message": "Invalid response from Geocoding API."
        }, status=502)


# Day 78 - Routes / Distance / Duration API
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def calculate_route(request):

    latitude_from = request.query_params.get('from_lat')
    longitude_from = request.query_params.get('from_lon')

    latitude_to = request.query_params.get('to_lat')
    longitude_to = request.query_params.get('to_lon')

    # Validate coordinates
    try:
        latitude_from = float(latitude_from)
        longitude_from = float(longitude_from)

        latitude_to = float(latitude_to)
        longitude_to = float(longitude_to)

        if not (-90 <= latitude_from <= 90):
            raise ValueError

        if not (-90 <= latitude_to <= 90):
            raise ValueError

        if not (-180 <= longitude_from <= 180):
            raise ValueError

        if not (-180 <= longitude_to <= 180):
            raise ValueError

    except (ValueError, TypeError):
        return Response({
            "success": False,
            "message": "Valid pickup and drop coordinates are required."
        }, status=400)

    # Validate travel mode
    mode = request.query_params.get(
        'mode', 'motorcycle'
    ).strip().lower()

    allowed_modes = [
        'motorcycle',
        'scooter',
        'drive',
        'bicycle',
        'walk',
    ]

    if mode not in allowed_modes:
        return Response({
            "success": False,
            "message": "Invalid travel mode."
        }, status=400)

    # Check Geoapify API key
    api_key = settings.GEOAPIFY_API_KEY

    if not api_key:
        return Response({
            "success": False,
            "message": "Routing API is not configured."
        }, status=503)

    # Geoapify Routing API parameters
    params = {
        "waypoints": (
            f"{latitude_from},{longitude_from}|"
            f"{latitude_to},{longitude_to}"
        ),
        "mode": mode,
        "apiKey": api_key,
    }

    try:
        response = requests.get(
            GEOAPIFY_ROUTING_URL,
            params=params,
            timeout=15
        )

        response.raise_for_status()

        data = response.json()

        features = data.get('features', [])

        if not features:
            return Response({
                "success": False,
                "message": "No route found between these locations."
            }, status=404)

        route = features[0]

        properties = route.get('properties', {})
        geometry = route.get('geometry', {})

        distance_meters = properties.get('distance')
        duration_seconds = properties.get('time')

        if (
            distance_meters is None
            or duration_seconds is None
            or not geometry.get('coordinates')
        ):
            return Response({
                "success": False,
                "message": "Invalid route data received."
            }, status=502)

        distance_meters = float(distance_meters)
        duration_seconds = float(duration_seconds)

        if distance_meters <= 0 or duration_seconds < 0:
            return Response({
                "success": False,
                "message": "Invalid distance or duration received."
            }, status=502)

        return Response({
            "success": True,
            "route": {
                "mode": mode,
                "distance_meters": distance_meters,
                "distance_km": round(
                    distance_meters / 1000, 2
                ),
                "duration_seconds": duration_seconds,
                "duration_minutes": math.ceil(
                    duration_seconds / 60
                ),
                "geometry": geometry,
            }
        }, status=200)

    except requests.RequestException:
        return Response({
            "success": False,
            "message": "Unable to calculate route right now."
        }, status=502)

    except (ValueError, TypeError, KeyError):
        return Response({
            "success": False,
            "message": "Invalid response from Routing API."
        }, status=502)
