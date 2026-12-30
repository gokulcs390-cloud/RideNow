from decimal import Decimal, ROUND_HALF_UP


# Day 79 - RideNow Fare Rules

FARE_RULES = {
    "Bike": {
        "base_fare": Decimal("30.00"),
        "per_km": Decimal("8.00"),
        "per_minute": Decimal("0.50"),
        "minimum_fare": Decimal("40.00"),
    },
    "Auto": {
        "base_fare": Decimal("50.00"),
        "per_km": Decimal("12.00"),
        "per_minute": Decimal("1.00"),
        "minimum_fare": Decimal("60.00"),
    },
    "Car": {
        "base_fare": Decimal("100.00"),
        "per_km": Decimal("15.00"),
        "per_minute": Decimal("1.50"),
        "minimum_fare": Decimal("120.00"),
    },
}

RIDENOW_COMMISSION_PERCENT = Decimal("4")
DRIVER_SHARE_PERCENT = Decimal("96")


def calculate_ride_fare(vehicle_type, distance_km, duration_minutes):

    if vehicle_type not in FARE_RULES:
        raise ValueError("Invalid vehicle type.")

    distance = Decimal(str(distance_km))
    duration = Decimal(str(duration_minutes))

    if distance <= 0:
        raise ValueError("Distance must be greater than zero.")

    if duration < 0:
        raise ValueError("Duration cannot be negative.")

    rules = FARE_RULES[vehicle_type]

    base_fare = rules["base_fare"]

    distance_charge = distance * rules["per_km"]

    time_charge = duration * rules["per_minute"]

    calculated_fare = (
        base_fare +
        distance_charge +
        time_charge
    )

    customer_fare = max(
        calculated_fare,
        rules["minimum_fare"]
    )

    customer_fare = customer_fare.quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )

    ridenow_commission = (
        customer_fare * RIDENOW_COMMISSION_PERCENT / Decimal("100")
    ).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )

    driver_earnings = customer_fare - ridenow_commission

    return {
        "base_fare": base_fare,
        "distance_charge": distance_charge.quantize(Decimal("0.01")),
        "time_charge": time_charge.quantize(Decimal("0.01")),
        "customer_fare": customer_fare,
        "ridenow_commission": ridenow_commission,
        "driver_earnings": driver_earnings,
    }