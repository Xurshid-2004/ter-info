"""Kirish/chiqish va rollar testlari.  Ishga tushirish: python manage.py test"""
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.management import call_command
from rest_framework.test import APITestCase

from .models import Profile, Role, is_admin


class AuthApiTests(APITestCase):
    def setUp(self):
        cache.clear()  # login throttle hisoblagichi testlar orasida tozalanadi
        self.user = get_user_model().objects.create_user(username='Nabijon', password='Sinov-parol-9')
        Profile.objects.filter(user=self.user).update(role=Role.ADMIN)

    def login(self, login='Nabijon', parol='Sinov-parol-9'):
        return self.client.post('/api/auth/login/', {'login': login, 'parol': parol}, format='json')

    def test_profile_created_automatically_as_viewer(self):
        other = get_user_model().objects.create_user(username='oddiy', password='x')
        self.assertEqual(other.profile.role, Role.VIEWER)
        self.assertFalse(is_admin(other))

    def test_login_success_returns_token_and_role(self):
        response = self.login()
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data['token'])
        self.assertEqual(data['user']['username'], 'Nabijon')
        self.assertEqual(data['user']['role'], 'admin')
        self.assertTrue(data['user']['isAdmin'])

    def test_login_is_case_insensitive(self):
        self.assertEqual(self.login(login='nabijon').status_code, 200)

    def test_wrong_password(self):
        response = self.login(parol='notogri')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()['code'], 'invalid_credentials')

    def test_me_and_logout(self):
        token = self.login().json()['token']
        self.assertEqual(self.client.get('/api/auth/me/').status_code, 401)

        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        self.assertEqual(self.client.get('/api/auth/me/').json()['user']['username'], 'Nabijon')

        self.assertEqual(self.client.post('/api/auth/logout/').status_code, 204)
        # Token bekor qilingan — endi ishlamaydi
        self.assertEqual(self.client.get('/api/auth/me/').status_code, 401)

    def test_admin_token_can_write(self):
        token = self.login().json()['token']
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        response = self.client.post(
            '/api/byox/toshkent/rahbariyat/',
            {'fish': 'A', 'lavozimi': 'B', 'telefonRaqami': '+998901234567'},
            format='json',
        )
        self.assertEqual(response.status_code, 201)

    def test_login_throttled(self):
        for _ in range(10):
            self.login(parol='notogri')
        self.assertEqual(self.login().status_code, 429)


class EnsureAdminCommandTests(APITestCase):
    def test_creates_admin(self):
        import os
        os.environ['ADMIN_PASSWORD'] = 'Kuchli-Parol-77'
        try:
            call_command('ensure_admin', login='Boshliq', stdout=open(os.devnull, 'w'))
        finally:
            del os.environ['ADMIN_PASSWORD']
        user = get_user_model().objects.get(username='Boshliq')
        self.assertTrue(user.is_superuser and user.is_staff)
        self.assertEqual(user.profile.role, Role.ADMIN)
        self.assertTrue(user.check_password('Kuchli-Parol-77'))


class ByoxAdminRoleTests(APITestCase):
    def setUp(self):
        cache.clear()

    def test_command_creates_byox_admin_and_login_payload(self):
        import os
        os.environ['ADMIN_PASSWORD'] = 'Kuchli-Parol-77'
        try:
            call_command('ensure_admin', login='qarshi_admin', byox='qarshi', stdout=open(os.devnull, 'w'))
        finally:
            del os.environ['ADMIN_PASSWORD']
        user = get_user_model().objects.get(username='qarshi_admin')
        # BYOX admini Django admin panelga kira olmaydi
        self.assertFalse(user.is_superuser or user.is_staff)

        data = self.client.post(
            '/api/auth/login/', {'login': 'qarshi_admin', 'parol': 'Kuchli-Parol-77'}, format='json',
        ).json()
        self.assertEqual(data['user']['role'], 'byox_admin')
        self.assertEqual(data['user']['branch'], 'qarshi')
        self.assertFalse(data['user']['isAdmin'])

    def test_byox_admin_without_branch_is_invalid(self):
        from django.core.exceptions import ValidationError
        user = get_user_model().objects.create_user(username='x', password='y')
        user.profile.role = Role.BYOX_ADMIN
        with self.assertRaises(ValidationError):
            user.profile.full_clean()
