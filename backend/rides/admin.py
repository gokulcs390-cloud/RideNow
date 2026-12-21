
from django.contrib import admin
from .models import Ride


@admin.register(Ride)
class RideAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'pickup_location',
        'drop_location',
        'distance',
        'fare',
        'status',
    )

    search_fields = (
        'pickup_location',
        'drop_location',
    )

    list_filter = (
        'status',
    )
