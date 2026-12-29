
from rest_framework import serializers
from .models import Ride


class RideSerializer(serializers.ModelSerializer):

    class Meta:
        model = Ride

        fields = [
            'id',
            'user',
            'pickup_location',
            'drop_location',

            # Day 71 - GPS Coordinates
            'pickup_latitude',
            'pickup_longitude',
            'drop_latitude',
            'drop_longitude',

            'distance',
            'fare',
            'status',
            'vehicle_type',
            'base_fare',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'user',
            'created_at'
        ]

    # Validate pickup location
    def validate_pickup_location(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Pickup location cannot be empty."
            )

        return value.strip()

    # Validate drop location
    def validate_drop_location(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Drop location cannot be empty."
            )

        return value.strip()

    # Validate distance
    def validate_distance(self, value):

        if value <= 0:
            raise serializers.ValidationError(
                "Distance must be greater than zero."
            )

        return value

    # Validate fare
    def validate_fare(self, value):

        if value < 0:
            raise serializers.ValidationError(
                "Fare cannot be negative."
            )

        return value

    # Validate vehicle type
    def validate_vehicle_type(self, value):

        allowed_vehicles = ['Bike', 'Auto', 'Car']

        if value and value not in allowed_vehicles:
            raise serializers.ValidationError(
                "Vehicle type must be Bike, Auto or Car."
            )

        return value

    # Object-level validation
    def validate(self, data):

        pickup = data.get(
            'pickup_location',
            self.instance.pickup_location if self.instance else ''
        )

        drop = data.get(
            'drop_location',
            self.instance.drop_location if self.instance else ''
        )

        if pickup and drop and pickup.strip().lower() == drop.strip().lower():
            raise serializers.ValidationError({
                'drop_location': 'Pickup and drop locations cannot be the same.'
            })

        return data
