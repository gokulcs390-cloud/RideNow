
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
