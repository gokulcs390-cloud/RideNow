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
            'status'
        ]

        read_only_fields = ['user']