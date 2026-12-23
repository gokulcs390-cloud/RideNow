
from rest_framework import serializers


def validate_phone(value):
    """
    Validate phone number.

    Empty phone is allowed because new registrations
    initially create profiles with an empty phone.
    """

    if value == "":
        return value

    if not value.isdigit():
        raise serializers.ValidationError(
            "Phone number must contain only digits."
        )

    if len(value) != 10:
        raise serializers.ValidationError(
            "Phone number must contain exactly 10 digits."
        )

    return value
