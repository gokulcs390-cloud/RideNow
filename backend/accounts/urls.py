
from django.urls import path
from . import views

urlpatterns = [

    # User Registration API
    path(
        'register/',
        views.register_user,
        name='register'
    ),

    # Day 66 - Driver Vehicle Registration API
    path(
        'driver/vehicle/',
        views.driver_vehicle,
        name='driver_vehicle'
    ),

    # Day 67 - Driver Document Upload API
    path(
        'driver/documents/',
        views.driver_document,
        name='driver_document'
    ),

    # Day 33 - User Logout API
    path(
        'logout/',
        views.logout_user,
        name='logout'
    ),

    # View Logged-in User Profile API
    path(
        'profile/',
        views.user_profile,
        name='user_profile'
    ),

    # Update Logged-in User Profile API
    path(
        'profile/update/',
        views.update_user_profile,
        name='update_user_profile'
    ),

    # Admin - View All Registered Users API
    path(
        'admin/users/',
        views.admin_user_list,
        name='admin_user_list'
    ),

    # Admin - View Individual User Details API
    path(
        'admin/users/<int:user_id>/',
        views.admin_user_detail,
        name='admin_user_detail'
    ),

    # Day 27 - Admin Activate / Deactivate User API
    path(
        'admin/users/<int:user_id>/status/',
        views.admin_update_user_status,
        name='admin_update_user_status'
    ),

    # Day 27 - Admin Delete User API
    path(
        'admin/users/<int:user_id>/delete/',
        views.admin_delete_user,
        name='admin_delete_user'
    ),

    path(
        'driver/availability/',
        views.driver_availability,
        name='driver_availability'
    ),

]
