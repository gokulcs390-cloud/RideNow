
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile


# User Registration Serializer
class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'email',
            'password'
        ]

    def create(self, validated_data):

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
            phone=''
        )

        return user


# User Profile Serializer
class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = UserProfile

        fields = [
            'id',
            'user',
            'username',
            'email',
            'phone'
        ]
