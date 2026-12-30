
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework.reverse import reverse

from accounts.models import UserProfile
from .models import Ride


class RideCRUDAPITests(APITestCase):

    def setUp(self):

        self.customer = User.objects.create_user(
            username="ridecustomer",
            email="ridecustomer@gmail.com",
            password="Ride@12345"
        )

        UserProfile.objects.create(
            user=self.customer,
            phone="",
            role="customer"
        )

        self.other_customer = User.objects.create_user(
            username="othercustomer",
            email="othercustomer@gmail.com",
            password="Other@12345"
        )

        UserProfile.objects.create(
            user=self.other_customer,
            phone="",
            role="customer"
        )

        self.ride_list_url = reverse('ride_api_list')

        self.ride_data = {
            "pickup_location": "Gandhipuram",
            "drop_location": "Peelamedu",
            "distance": 5,
            "duration_minutes": 10,
            "fare": 9999,
            "vehicle_type": "Bike",
            "base_fare": 9999
        }

        self.client.force_authenticate(user=self.customer)

    # Test 1: Create Ride and Verify Server Fare
    def test_create_ride(self):

        initial_count = Ride.objects.count()

        response = self.client.post(
            self.ride_list_url,
            self.ride_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            Ride.objects.count(),
            initial_count + 1
        )

        ride = Ride.objects.latest('id')

        self.assertEqual(ride.user, self.customer)
        self.assertEqual(ride.pickup_location, "Gandhipuram")

        # Server calculated fare:
        # 30 + (5 * 8) + (10 * 0.50) = 75
        self.assertAlmostEqual(ride.base_fare, 30)
        self.assertAlmostEqual(ride.fare, 75)
        self.assertAlmostEqual(ride.ridenow_commission, 3)
        self.assertAlmostEqual(ride.driver_earnings, 72)

        # Client-provided fake fare must be ignored
        self.assertNotEqual(ride.fare, 9999)

    # Test 2: List Own Rides
    def test_list_own_rides(self):

        Ride.objects.create(
            user=self.customer,
            pickup_location="Gandhipuram",
            drop_location="Peelamedu",
            distance=5,
            fare=100
        )

        Ride.objects.create(
            user=self.other_customer,
            pickup_location="Chennai",
            drop_location="Coimbatore",
            distance=20,
            fare=400
        )

        response = self.client.get(self.ride_list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(response.data['count'], 1)

    # Test 3: Retrieve Own Ride
    def test_retrieve_own_ride(self):

        ride = Ride.objects.create(
            user=self.customer,
            pickup_location="Gandhipuram",
            drop_location="Peelamedu",
            distance=5,
            fare=100
        )

        url = reverse(
            'ride_api_detail',
            kwargs={'ride_id': ride.id}
        )

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data['id'],
            ride.id
        )

    # Test 4: Update Own Ride
    def test_update_own_ride(self):

        ride = Ride.objects.create(
            user=self.customer,
            pickup_location="Gandhipuram",
            drop_location="Peelamedu",
            distance=5,
            fare=100,
            vehicle_type="Bike"
        )

        url = reverse(
            'ride_api_detail',
            kwargs={'ride_id': ride.id}
        )

        updated_data = {
            "pickup_location": "RS Puram",
            "drop_location": "Peelamedu",
            "distance": 6,
            "duration_minutes": 10,
            "fare": 9999,
            "vehicle_type": "Bike"
        }

        response = self.client.put(
            url,
            updated_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        ride.refresh_from_db()

        self.assertEqual(ride.pickup_location, "RS Puram")

        # 30 + (6 * 8) + (10 * 0.50) = 83
        self.assertAlmostEqual(ride.fare, 83)
        self.assertAlmostEqual(ride.ridenow_commission, 3.32)
        self.assertAlmostEqual(ride.driver_earnings, 79.68)

    # Test 5: Delete Own Ride
    def test_delete_own_ride(self):

        ride = Ride.objects.create(
            user=self.customer,
            pickup_location="Gandhipuram",
            drop_location="Peelamedu",
            distance=5,
            fare=100
        )

        url = reverse(
            'ride_api_delete',
            kwargs={'ride_id': ride.id}
        )

        response = self.client.delete(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertFalse(
            Ride.objects.filter(id=ride.id).exists()
        )

    # Test 6: Customer Cannot Access Another Customer's Ride
    def test_customer_cannot_access_other_customer_ride(self):

        ride = Ride.objects.create(
            user=self.other_customer,
            pickup_location="Chennai",
            drop_location="Coimbatore",
            distance=20,
            fare=400
        )

        url = reverse(
            'ride_api_detail',
            kwargs={'ride_id': ride.id}
        )

        response = self.client.put(
            url,
            {
                "pickup_location": "Salem",
                "drop_location": "Erode",
                "distance": 10,
                "fare": 200,
                "vehicle_type": "Bike"
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )
