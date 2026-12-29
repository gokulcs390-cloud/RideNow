
from rest_framework import serializers
from django.contrib.auth.models import User

from .models import UserProfile, Vehicle, DriverDocument
from .validators import validate_phone


# User Registration Serializer
class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    role = serializers.ChoiceField(
        choices=UserProfile.ROLE_CHOICES,
        default='customer',
        write_only=True
    )

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'email',
            'password',
            'role'
        ]

    def validate_email(self, value):

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Email already registered."
            )

        return value

    def create(self, validated_data):

        role = validated_data.pop('role', 'customer')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )

        # Automatically create user profile
        UserProfile.objects.create(
            user=user,
            username=user.username,
            email=user.email,
            phone='',
            role=role
        )

        return user


# User Profile Serializer
class UserProfileSerializer(serializers.ModelSerializer):

    phone = serializers.CharField(
        max_length=15,
        required=False,
        allow_blank=True,
        validators=[validate_phone]
    )

    class Meta:
        model = UserProfile

        fields = [
            'id',
            'user',
            'username',
            'email',
            'phone',
            'role'
        ]

        read_only_fields = [
            'id',
            'user',
            'role'
        ]


# Day 66 - Driver Vehicle Serializer
# Day 68 - Driver Availability Status
class VehicleSerializer(serializers.ModelSerializer):

    class Meta:
        model = Vehicle

        fields = [
            'id',
            'vehicle_type',
            'vehicle_number',
            'license_number',
            'is_available',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'created_at'
        ]


# Day 67 - Driver Document Serializer
class DriverDocumentSerializer(serializers.ModelSerializer):

    class Meta:
        model = DriverDocument

        fields = [
            'id',
            'document_type',
            'document_file',
            'uploaded_at'
        ]

        read_only_fields = [
            'id',
            'uploaded_at'
        ]
