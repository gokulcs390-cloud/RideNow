
from decimal import Decimal

from django.test import SimpleTestCase

from .fare_service import calculate_ride_fare


class RideFareCalculationTests(SimpleTestCase):

    def test_bike_fare_calculation(self):
        result = calculate_ride_fare("Bike", 5, 10)

        self.assertEqual(result["base_fare"], Decimal("30.00"))
        self.assertEqual(result["distance_charge"], Decimal("40.00"))
        self.assertEqual(result["time_charge"], Decimal("5.00"))
        self.assertEqual(result["customer_fare"], Decimal("75.00"))
        self.assertEqual(result["ridenow_commission"], Decimal("3.00"))
        self.assertEqual(result["driver_earnings"], Decimal("72.00"))

    def test_auto_fare_calculation(self):
        result = calculate_ride_fare("Auto", 5, 10)

        self.assertEqual(result["customer_fare"], Decimal("120.00"))
        self.assertEqual(result["ridenow_commission"], Decimal("4.80"))
        self.assertEqual(result["driver_earnings"], Decimal("115.20"))

    def test_car_fare_calculation(self):
        result = calculate_ride_fare("Car", 5, 10)

        self.assertEqual(result["customer_fare"], Decimal("190.00"))
        self.assertEqual(result["ridenow_commission"], Decimal("7.60"))
        self.assertEqual(result["driver_earnings"], Decimal("182.40"))

    def test_bike_minimum_fare(self):
        result = calculate_ride_fare("Bike", 0.1, 1)

        self.assertEqual(result["customer_fare"], Decimal("40.00"))

    def test_auto_minimum_fare(self):
        result = calculate_ride_fare("Auto", 0.1, 1)

        self.assertEqual(result["customer_fare"], Decimal("60.00"))

    def test_car_minimum_fare(self):
        result = calculate_ride_fare("Car", 0.1, 1)

        self.assertEqual(result["customer_fare"], Decimal("120.00"))

    def test_invalid_vehicle_type(self):
        with self.assertRaises(ValueError):
            calculate_ride_fare("Bus", 5, 10)

    def test_zero_distance(self):
        with self.assertRaises(ValueError):
            calculate_ride_fare("Bike", 0, 10)

    def test_negative_distance(self):
        with self.assertRaises(ValueError):
            calculate_ride_fare("Bike", -5, 10)

    def test_negative_duration(self):
        with self.assertRaises(ValueError):
            calculate_ride_fare("Bike", 5, -10)
