
from django.urls import path
from . import views
from . import driver_actions
from . import place_views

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

    # Day 49 - Cancel Ride API
    path(
        'api/rides/cancel/<int:ride_id>/',
        views.cancel_ride,
        name='cancel_ride'
    ),

    # Admin Dashboard API
    path(
        'api/admin/dashboard/',
        views.dashboard_statistics,
        name='dashboard_statistics'
    ),

    # Admin Driver Search API
    path(
        'api/admin/drivers/',
        views.search_drivers,
        name='search_drivers'
    ),

    # Admin Driver Assignment API
    path(
        'api/admin/rides/<int:ride_id>/assign-driver/',
        views.assign_driver,
        name='assign_driver'
    ),

    # Driver Assigned Rides API
    path(
        'api/driver/rides/',
        views.driver_assigned_rides,
        name='driver_assigned_rides'
    ),

    # Day 69 - Driver Incoming Requests API
    path(
        'api/driver/incoming-requests/',
        views.driver_incoming_requests,
        name='driver_incoming_requests'
    ),

    # Day 70 - Driver Accept Ride API
    path(
        'api/driver/rides/<int:ride_id>/accept/',
        driver_actions.driver_accept_ride,
        name='driver_accept_ride'
    ),

    # Day 70 - Driver Reject Ride API
    path(
        'api/driver/rides/<int:ride_id>/reject/',
        driver_actions.driver_reject_ride,
        name='driver_reject_ride'
    ),

    # Day 76 - Places Autocomplete API
    path(
        'api/places/autocomplete/',
        place_views.place_autocomplete,
        name='place_autocomplete'
    ),

    # Day 77 - Geocoding API
    path(
        'api/places/geocode/',
        place_views.geocode_address,
        name='geocode_address'
    ),

    # Day 77 - Reverse Geocoding API
    path(
        'api/places/reverse-geocode/',
        place_views.reverse_geocode,
        name='reverse_geocode'
    ),

    # Day 78 - Routes / Distance / Duration API
    path(
        'api/places/route/',
        place_views.calculate_route,
        name='calculate_route'
    ),
]
