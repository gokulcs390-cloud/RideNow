
from rest_framework.decorators import (
    api_view,
    permission_classes,
    parser_classes
)
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from rest_framework.permissions import (
    IsAuthenticated,
    IsAdminUser
)

from django.contrib.auth.models import User

from .serializers import (
    RegisterSerializer,
    UserProfileSerializer,
    VehicleSerializer,
    DriverDocumentSerializer
)

from .models import UserProfile, Vehicle, DriverDocument


# User Registration API
@api_view(['POST'])
def register_user(request):

    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():

        serializer.save()

        return Response(
            {
                "message": "User registered successfully!",
                "data": serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Logged-in User Profile API
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):

    try:
        profile = UserProfile.objects.get(user=request.user)
        serializer = UserProfileSerializer(profile)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    except UserProfile.DoesNotExist:
        return Response(
            {"message": "User profile not found!"},
            status=status.HTTP_404_NOT_FOUND
        )


# Update Logged-in User Profile API
@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_user_profile(request):

    try:
        profile = UserProfile.objects.get(user=request.user)

        serializer = UserProfileSerializer(
            profile,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "message": "Profile updated successfully!",
                    "data": serializer.data
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    except UserProfile.DoesNotExist:
        return Response(
            {"message": "User profile not found!"},
            status=status.HTTP_404_NOT_FOUND
        )


# Day 66 - Driver Vehicle Registration API
@api_view(['POST', 'GET'])
@permission_classes([IsAuthenticated])
def driver_vehicle(request):

    try:
        profile = UserProfile.objects.get(user=request.user)

    except UserProfile.DoesNotExist:
        return Response(
            {"message": "Driver profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if profile.role != 'driver':
        return Response(
            {
                "message": "Only registered drivers can manage vehicle details."
            },
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == 'POST':

        if Vehicle.objects.filter(driver=request.user).exists():
            return Response(
                {"message": "Vehicle details already registered."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = VehicleSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(driver=request.user)

            return Response(
                {
                    "message": "Vehicle details registered successfully!",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        vehicle = Vehicle.objects.get(driver=request.user)

    except Vehicle.DoesNotExist:
        return Response(
            {"message": "Vehicle details not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = VehicleSerializer(vehicle)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# Day 68 - Driver Availability Toggle API
@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def driver_availability(request):

    # Check whether logged-in user is a driver
    try:
        profile = UserProfile.objects.get(user=request.user)

    except UserProfile.DoesNotExist:
        return Response(
            {"message": "Driver profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if profile.role != 'driver':
        return Response(
            {"message": "Only drivers can update availability."},
            status=status.HTTP_403_FORBIDDEN
        )

    # Get driver's registered vehicle
    try:
        vehicle = Vehicle.objects.get(driver=request.user)

    except Vehicle.DoesNotExist:
        return Response(
            {"message": "Please register your vehicle first."},
            status=status.HTTP_404_NOT_FOUND
        )

    # Get current availability status
    if request.method == 'GET':

        return Response(
            {
                "message": "Driver availability status retrieved.",
                "is_available": vehicle.is_available,
                "status": (
                    "Online"
                    if vehicle.is_available
                    else "Offline"
                )
            },
            status=status.HTTP_200_OK
        )

    # Update availability status
    is_available = request.data.get('is_available')

    if not isinstance(is_available, bool):
        return Response(
            {
                "message": "Please provide is_available as true or false."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    vehicle.is_available = is_available

    vehicle.save(update_fields=['is_available'])

    return Response(
        {
            "message": (
                "Driver is now Online!"
                if is_available
                else "Driver is now Offline!"
            ),
            "is_available": vehicle.is_available,
            "status": (
                "Online"
                if vehicle.is_available
                else "Offline"
            )
        },
        status=status.HTTP_200_OK
    )


# Day 67 - Driver Document Upload API
@api_view(['POST', 'GET'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def driver_document(request):

    try:
        profile = UserProfile.objects.get(user=request.user)

    except UserProfile.DoesNotExist:
        return Response(
            {"message": "Driver profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if profile.role != 'driver':
        return Response(
            {
                "message": "Only registered drivers can upload documents."
            },
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == 'POST':

        uploaded_file = request.FILES.get('document_file')

        if not uploaded_file:
            return Response(
                {"message": "Please upload a document file."},
                status=status.HTTP_400_BAD_REQUEST
            )

        allowed_extensions = ['.pdf', '.jpg', '.jpeg', '.png']

        file_extension = uploaded_file.name.lower().rsplit('.', 1)

        if len(file_extension) < 2:
            return Response(
                {"message": "Invalid file format."},
                status=status.HTTP_400_BAD_REQUEST
            )

        extension = '.' + file_extension[-1]

        if extension not in allowed_extensions:
            return Response(
                {
                    "message": "Only PDF, JPG, JPEG and PNG files are allowed."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if uploaded_file.size > 5 * 1024 * 1024:
            return Response(
                {"message": "File size must not exceed 5 MB."},
                status=status.HTTP_400_BAD_REQUEST
            )

        document_type = request.data.get('document_type')

        if DriverDocument.objects.filter(
            driver=request.user,
            document_type=document_type
        ).exists():

            return Response(
                {
                    "message": "This document type is already uploaded."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = DriverDocumentSerializer(
            data=request.data
        )

        if serializer.is_valid():
            serializer.save(driver=request.user)

            return Response(
                {
                    "message": "Driver document uploaded successfully!",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    documents = DriverDocument.objects.filter(
        driver=request.user
    ).order_by('-uploaded_at')

    serializer = DriverDocumentSerializer(
        documents,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# Admin - View All Registered Users API
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_user_list(request):

    users = User.objects.all().order_by('-id')

    data = []

    for user in users:

        try:
            profile = UserProfile.objects.get(user=user)
            phone = profile.phone

        except UserProfile.DoesNotExist:
            phone = ""

        data.append({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "phone": phone,
            "is_active": user.is_active,
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser,
            "date_joined": user.date_joined
        })

    return Response(
        data,
        status=status.HTTP_200_OK
    )


# Admin - View Individual User Details API
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_user_detail(request, user_id):

    try:
        user = User.objects.get(id=user_id)

    except User.DoesNotExist:
        return Response(
            {"message": "User not found!"},
            status=status.HTTP_404_NOT_FOUND
        )

    try:
        profile = UserProfile.objects.get(user=user)
        phone = profile.phone

    except UserProfile.DoesNotExist:
        phone = ""

    data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "phone": phone,
        "is_active": user.is_active,
        "is_staff": user.is_staff,
        "is_superuser": user.is_superuser,
        "date_joined": user.date_joined
    }

    return Response(
        data,
        status=status.HTTP_200_OK
    )


# Day 27 - Admin Activate / Deactivate User API
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_update_user_status(request, user_id):

    try:
        user = User.objects.get(id=user_id)

    except User.DoesNotExist:
        return Response(
            {"message": "User not found!"},
            status=status.HTTP_404_NOT_FOUND
        )

    if user.is_staff or user.is_superuser:
        return Response(
            {"message": "Admin accounts cannot be modified!"},
            status=status.HTTP_403_FORBIDDEN
        )

    is_active = request.data.get("is_active")

    if not isinstance(is_active, bool):
        return Response(
            {"message": "Please provide is_active as true or false."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user.is_active = is_active
    user.save(update_fields=["is_active"])

    return Response(
        {
            "message": (
                "User activated successfully!"
                if is_active
                else "User deactivated successfully!"
            ),
            "user_id": user.id,
            "username": user.username,
            "is_active": user.is_active
        },
        status=status.HTTP_200_OK
    )


# Day 27 - Admin Delete User API
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_user(request, user_id):

    try:
        user = User.objects.get(id=user_id)

    except User.DoesNotExist:
        return Response(
            {"message": "User not found!"},
            status=status.HTTP_404_NOT_FOUND
        )

    if user.is_staff or user.is_superuser:
        return Response(
            {"message": "Admin accounts cannot be deleted!"},
            status=status.HTTP_403_FORBIDDEN
        )

    if user.id == request.user.id:
        return Response(
            {"message": "You cannot delete your own account!"},
            status=status.HTTP_403_FORBIDDEN
        )

    username = user.username
    user.delete()

    return Response(
        {
            "message": "User deleted successfully!",
            "username": username
        },
        status=status.HTTP_200_OK
    )


# Day 33 - User Logout API
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_user(request):

    refresh_token = request.data.get('refresh')

    if not refresh_token:
        return Response(
            {"message": "Refresh token is required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        token = RefreshToken(refresh_token)
        token.blacklist()

        return Response(
            {"message": "Logout successful!"},
            status=status.HTTP_200_OK
        )

    except TokenError:
        return Response(
            {"message": "Invalid or expired refresh token."},
            status=status.HTTP_400_BAD_REQUEST
        )
