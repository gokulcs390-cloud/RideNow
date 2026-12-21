
from django.urls import path
from . import views

urlpatterns = [

    # Home page
    path('', views.home, name='home'),

    # Get all rides
    path('rides/', views.ride_list, name='ride_list'),

    # Get single ride
    path('rides/<int:ride_id>/', views.ride_detail, name='ride_detail'),

    # Create new ride using POST
    path('rides/create/', views.create_ride, name='create_ride'),

    # Update existing ride using PUT
    path('rides/update/<int:ride_id>/', views.update_ride, name='update_ride'),

    # Delete existing ride using DELETE
    path('rides/delete/<int:ride_id>/', views.delete_ride, name='delete_ride'),

    # Get logged-in user's rides and create ride
    path('api/rides/', views.ride_api_list, name='ride_api_list'),

    # Update logged-in user's ride
    path('api/rides/<int:ride_id>/', views.ride_api_detail, name='ride_api_detail'),

    # Delete logged-in user's ride
    path(
        'api/rides/delete/<int:ride_id>/',
        views.ride_api_delete,
        name='ride_api_delete'
    ),

    # Admin Dashboard Statistics
    path(
        'api/admin/dashboard/',
        views.dashboard_statistics,
        name='dashboard_statistics'
    ),

]
