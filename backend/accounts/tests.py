
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework.reverse import reverse

from .models import UserProfile


User = get_user_model()


class RegistrationAPITests(APITestCase):

    def setUp(self):
        self.register_url = reverse('register')

        self.valid_data = {
            "username": "testcustomer",
            "email": "testcustomer@gmail.com",
            "password": "Test@12345",
            "role": "customer"
        }

    def test_user_registration_success(self):
        response = self.client.post(
            self.register_url,
            self.valid_data,
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        user = User.objects.get(username="testcustomer")

        self.assertTrue(user.check_password("Test@12345"))
        self.assertTrue(UserProfile.objects.filter(user=user).exists())

    def test_duplicate_email_registration(self):
        User.objects.create_user(
            username="existinguser",
            email="testcustomer@gmail.com",
            password="Existing@123"
        )

        response = self.client.post(
            self.register_url,
            self.valid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_short_password_registration(self):
        invalid_data = self.valid_data.copy()
        invalid_data["password"] = "Test12"

        response = self.client.post(
            self.register_url,
            invalid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertFalse(
            User.objects.filter(username="testcustomer").exists()
        )


class LoginAPITests(APITestCase):

    def setUp(self):
        self.login_url = reverse('token_obtain_pair')

        self.user = User.objects.create_user(
            username="loginuser",
            email="loginuser@gmail.com",
            password="Login@12345"
        )

        UserProfile.objects.create(
            user=self.user,
            phone="",
            role="customer"
        )

        self.login_data = {
            "username": "loginuser",
            "password": "Login@12345"
        }

    def test_login_success(self):
        response = self.client.post(
            self.login_url,
            self.login_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_invalid_password(self):
        invalid_data = self.login_data.copy()
        invalid_data["password"] = "WrongPassword123"

        response = self.client.post(
            self.login_url,
            invalid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


class PermissionsAPITests(APITestCase):

    def setUp(self):
        self.profile_url = reverse('user_profile')
        self.admin_users_url = reverse('admin_user_list')

        self.customer = User.objects.create_user(
            username="permissionuser",
            email="permissionuser@gmail.com",
            password="Permission@123"
        )

        UserProfile.objects.create(
            user=self.customer,
            phone="",
            role="customer"
        )

    # Test 1: Unauthenticated user cannot access profile
    def test_unauthenticated_profile_access(self):
        response = self.client.get(self.profile_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    # Test 2: Authenticated customer can access own profile
    def test_authenticated_profile_access(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.profile_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    # Test 3: Normal customer cannot access admin users API
    def test_customer_cannot_access_admin_users(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.admin_users_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
