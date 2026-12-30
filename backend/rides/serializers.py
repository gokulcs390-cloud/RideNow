
from rest_framework import serializers

from .models import Ride
from .fare_service import calculate_ride_fare


class RideSerializer(serializers.ModelSerializer):

    vehicle_type = serializers.ChoiceField(
        choices=['Bike', 'Auto', 'Car']
    )

    duration_minutes = serializers.FloatField(
        min_value=0,
        required=False,
        default=0
    )

    class Meta:
        model = Ride

        fields = [
            'id',
            'user',
            'pickup_location',
            'drop_location',

            'pickup_latitude',
            'pickup_longitude',
            'drop_latitude',
            'drop_longitude',

            'distance',
            'duration_minutes',
            'vehicle_type',
            'status',

            'base_fare',
            'fare',
            'ridenow_commission',
            'driver_earnings',

            'created_at'
        ]

        read_only_fields = [
            'id',
            'user',
            'base_fare',
            'fare',
            'ridenow_commission',
            'driver_earnings',
            'created_at'
        ]

    def validate_pickup_location(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Pickup location cannot be empty."
            )

        return value.strip()

    def validate_drop_location(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Drop location cannot be empty."
            )

        return value.strip()

    def validate_distance(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Distance must be greater than zero."
            )

        return value

    def validate_duration_minutes(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Duration cannot be negative."
            )

        return value

    # Day 79 - Compare GPS coordinates instead of address text
    def validate(self, data):

        pickup_lat = data.get(
            'pickup_latitude',
            self.instance.pickup_latitude if self.instance else None
        )

        pickup_lon = data.get(
            'pickup_longitude',
            self.instance.pickup_longitude if self.instance else None
        )

        drop_lat = data.get(
            'drop_latitude',
            self.instance.drop_latitude if self.instance else None
        )

        drop_lon = data.get(
            'drop_longitude',
            self.instance.drop_longitude if self.instance else None
        )

        # If all coordinates are available, compare GPS locations.
        if all(
            value is not None
            for value in [
                pickup_lat,
                pickup_lon,
                drop_lat,
                drop_lon
            ]
        ):
            same_coordinates = (
                abs(float(pickup_lat) - float(drop_lat)) < 0.0000001
                and
                abs(float(pickup_lon) - float(drop_lon)) < 0.0000001
            )

            if same_coordinates:
                raise serializers.ValidationError({
                    'drop_location':
                        'Pickup and drop GPS locations cannot be the same.'
                })

        else:
            # Fallback when GPS coordinates are unavailable.
            pickup = data.get(
                'pickup_location',
                self.instance.pickup_location if self.instance else ''
            )

            drop = data.get(
                'drop_location',
                self.instance.drop_location if self.instance else ''
            )

            if (
                pickup and drop
                and pickup.strip().lower() == drop.strip().lower()
            ):
                raise serializers.ValidationError({
                    'drop_location':
                        'Pickup and drop locations cannot be the same.'
                })

        return data

    def apply_fare_calculation(
        self,
        validated_data,
        instance=None
    ):

        distance = validated_data.get(
            'distance',
            instance.distance if instance else None
        )

        duration = validated_data.get(
            'duration_minutes',
            instance.duration_minutes if instance else 0
        )

        vehicle = validated_data.get(
            'vehicle_type',
            instance.vehicle_type if instance else None
        )

        if distance is None:
            raise serializers.ValidationError({
                'distance': 'Distance is required.'
            })

        if not vehicle:
            raise serializers.ValidationError({
                'vehicle_type': 'Vehicle type is required.'
            })

        try:
            fare_details = calculate_ride_fare(
                vehicle,
                distance,
                duration
            )

        except ValueError as error:
            raise serializers.ValidationError({
                'fare': str(error)
            })

        validated_data['distance'] = distance
        validated_data['duration_minutes'] = duration
        validated_data['vehicle_type'] = vehicle

        validated_data['base_fare'] = float(
            fare_details['base_fare']
        )

        validated_data['fare'] = float(
            fare_details['customer_fare']
        )

        validated_data['ridenow_commission'] = float(
            fare_details['ridenow_commission']
        )

        validated_data['driver_earnings'] = float(
            fare_details['driver_earnings']
        )

        return validated_data

    def create(self, validated_data):

        validated_data = self.apply_fare_calculation(
            validated_data
        )

        return super().create(validated_data)

    def update(self, instance, validated_data):

        validated_data = self.apply_fare_calculation(
            validated_data,
            instance
        )

        return super().update(
            instance,
            validated_data
        )
