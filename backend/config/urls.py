
from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)


urlpatterns = [
    path('admin/', admin.site.urls),

    # OpenAPI Schema
    path(
        'api/schema/',
        SpectacularAPIView.as_view(),
        name='schema'
    ),

    # Swagger UI
    path(
        'api/docs/',
        SpectacularSwaggerView.as_view(url_name='schema'),
        name='swagger-ui'
    ),

    # ReDoc UI
    path(
        'api/redoc/',
        SpectacularRedocView.as_view(url_name='schema'),
        name='redoc'
    ),

    # Ride API
    path('', include('rides.urls')),

    # Account API
    path('api/accounts/', include('accounts.urls')),

    # JWT Login API
    path(
        'api/accounts/login/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),

    # JWT Refresh API
    path(
        'api/accounts/token/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),
]
