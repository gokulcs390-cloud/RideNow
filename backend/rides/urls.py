
from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),

    # Protected Ride APIs
    path(
        'api/rides/',
        views.ride_api_list,
        name='ride_api_list'
    ),
    path(
        'api/rides/<int:ride_id>/',
        views.ride_api_detail,
        name='ride_api_detail'
    ),
    path(
        'api/rides/delete/<int:ride_id>/',
        views.ride_api_delete,
        name='ride_api_delete'
    ),

    # Admin Dashboard API
    path(
        'api/admin/dashboard/',
        views.dashboard_statistics,
        name='dashboard_statistics'
    ),

    # Admin Driver Assignment API
    path(
        'api/admin/rides/<int:ride_id>/assign-driver/',
        views.assign_driver,
        name='assign_driver'
    ),

    path(
        'api/driver/rides/',
        views.driver_assigned_rides,
        name='driver_assigned_rides'
    ),
]
