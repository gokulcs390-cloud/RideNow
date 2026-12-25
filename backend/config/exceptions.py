
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):

    # Default Django REST Framework exception handler
    response = exception_handler(exc, context)

    # If DRF cannot handle the exception
    if response is None:
        return None

    error_details = response.data

    # Get error message
    if isinstance(error_details, dict) and 'detail' in error_details:
        message = str(error_details['detail'])

    elif response.status_code == 400:
        message = "Validation failed"

    else:
        message = "Request failed"

    # Consistent API error response
    response.data = {
        "success": False,
        "message": message,
        "errors": error_details
    }

    return response

