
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
