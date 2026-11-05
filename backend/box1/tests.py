"""API testlari: camelCase maydonlar, sahifalash, qidiruv, filtr, validatsiya.

Ishga tushirish:  python manage.py test
"""
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from accounts.models import Profile, Role

from .models import Leader, Reservoir, Vehicle

BASE = '/api/byox/toshkent'


def make_user(username, role, branch=''):
    user = get_user_model().objects.create_user(username=username, password='Parol-12345')
    Profile.objects.filter(user=user).update(role=role, branch=branch)
    user.refresh_from_db()
    return user


class AdminAPITestCase(APITestCase):
    """Yozish amallari faqat admin uchun — testlar admin nomidan ishlaydi."""

    def setUp(self):
        self.admin = make_user('admin-test', Role.ADMIN)
        self.client.force_authenticate(user=self.admin)


class LeaderApiTests(AdminAPITestCase):
    def test_create_and_read_camel_case(self):
        response = self.client.post(
            f'{BASE}/rahbariyat/',
            {
                'fish': 'Samiyev Saminjon Samiyevich',
                'lavozimi': "Yoqilg'i-ombor boshlig'i",
                'telefonRaqami': '+998 98 888 88 88',
                # yangi ixtiyoriy "yacheykalar"
                'email': 'samiyev@railway.uz',
                'mutaxassisligi': 'Muhandis',
                'qoshimcha': {'buyruqRaqami': '12-B', 'daraja': 1},
            },
            format='json',
        )
        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual(data['telefonRaqami'], '+998 98 888 88 88')
        self.assertEqual(data['email'], 'samiyev@railway.uz')
        # JSON "cho'ntak" ichidagi kalitlar o'zgarmasdan saqlanadi
        self.assertEqual(data['qoshimcha'], {'buyruqRaqami': '12-B', 'daraja': 1})
        self.assertIn('createdAt', data)

        record = Leader.objects.get(pk=data['id'])
        self.assertEqual(record.branch, 'toshkent')
        self.assertEqual(record.telefon_raqami, '+998 98 888 88 88')

    def test_list_is_paginated(self):
        for i in range(25):
            Leader.objects.create(
                branch='toshkent', fish=f'Xodim {i}', lavozimi='Mutaxassis',
                telefon_raqami='+998900000000',
            )
        Leader.objects.create(
            branch='buxoro', fish='Boshqa BYOX', lavozimi='X', telefon_raqami='1',
        )

        response = self.client.get(f'{BASE}/rahbariyat/')
        data = response.json()
        self.assertEqual(data['count'], 25)  # boshqa BYOX aralashmaydi
        self.assertEqual(len(data['results']), 20)
        self.assertIsNotNone(data['next'])

        page2 = self.client.get(f'{BASE}/rahbariyat/?page=2').json()
        self.assertEqual(len(page2['results']), 5)

        big_page = self.client.get(f'{BASE}/rahbariyat/?page_size=50').json()
        self.assertEqual(len(big_page['results']), 25)

    def test_search(self):
        Leader.objects.create(branch='toshkent', fish='Aliyev Vali', lavozimi='Boshliq', telefon_raqami='1')
        Leader.objects.create(branch='toshkent', fish='Karimov Salim', lavozimi='Hisobchi', telefon_raqami='2')

        data = self.client.get(f'{BASE}/rahbariyat/?search=aliyev').json()
        self.assertEqual(data['count'], 1)
        self.assertEqual(data['results'][0]['fish'], 'Aliyev Vali')


class VehicleApiTests(AdminAPITestCase):
    def _create(self, section, **extra):
        payload = {
            'rusumi': 'KAMAZ 65115 ATZ', 'turi': 'Benzovoz', 'ishlabChiqarilganYili': 2000,
            'davlatRaqami': '01 777 AAA', 'texnikXolati': 'Soz', 'haydovchisi': 'Samiyev S.',
            **extra,
        }
        return self.client.post(f'{BASE}/{section}/', payload, format='json')

    def test_sections_are_separate(self):
        self.assertEqual(self._create('avtotransport', rusumi='LACETTI', turi='Yengil avtomobil').status_code, 201)
        self.assertEqual(self._create('maxsus-texnika').status_code, 201)

        avto = self.client.get(f'{BASE}/avtotransport/').json()
        maxsus = self.client.get(f'{BASE}/maxsus-texnika/').json()
        self.assertEqual(avto['count'], 1)
        self.assertEqual(maxsus['count'], 1)
        self.assertEqual(avto['results'][0]['rusumi'], 'LACETTI')
        self.assertEqual(Vehicle.objects.get(rusumi='LACETTI').section, 'avtotransport')

    def test_filter_and_ordering(self):
        self._create('avtotransport', texnikXolati='Soz', ishlabChiqarilganYili=2000)
        self._create('avtotransport', texnikXolati='Nosoz', ishlabChiqarilganYili=2010, rusumi='ISUZU')

        soz = self.client.get(f'{BASE}/avtotransport/?texnikXolati=Soz').json()
        self.assertEqual(soz['count'], 1)
        self.assertEqual(soz['results'][0]['texnikXolati'], 'Soz')

        yil = self.client.get(f'{BASE}/avtotransport/?ishlabChiqarilganYili=2010').json()
        self.assertEqual(yil['count'], 1)

        ordered = self.client.get(f'{BASE}/avtotransport/?ordering=ishlab_chiqarilgan_yili').json()
        years = [r['ishlabChiqarilganYili'] for r in ordered['results']]
        self.assertEqual(years, sorted(years))

    def test_year_validation(self):
        response = self._create('avtotransport', ishlabChiqarilganYili=1800)
        self.assertEqual(response.status_code, 400)
        self.assertIn('ishlabChiqarilganYili', response.json())

    def test_extra_columns_optional_and_saved(self):
        response = self._create(
            'avtotransport',
            kuzovRaqami='XTA210990', rangi='Oq', probeg=150000,
            yoqilgiSarfi='32.50', qoshimcha={'garajRaqami': 7},
        )
        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual(data['kuzovRaqami'], 'XTA210990')
        self.assertEqual(data['probeg'], 150000)
        self.assertEqual(data['qoshimcha'], {'garajRaqami': 7})


class ReservoirApiTests(AdminAPITestCase):
    def test_create_update_delete(self):
        response = self.client.post(
            f'{BASE}/yoqilgi-rezervuar/',
            {
                'nomi': 'RVS-1000 №1', 'yoqilgiTuri': "Dizel yoqilg'isi", 'sigimi': '1000.00',
                'ishlabChiqarilganYili': 2005, 'texnikXolati': 'Soz', 'masulShaxs': 'Samiyev S.',
                'joylashuvi': 'Toshkent YO', 'qoldiq': '450.75',
            },
            format='json',
        )
        self.assertEqual(response.status_code, 201, response.content)
        rid = response.json()['id']
        self.assertEqual(response.json()['qoldiq'], '450.75')

        patched = self.client.patch(
            f'{BASE}/yoqilgi-rezervuar/{rid}/', {'texnikXolati': 'Nosoz'}, format='json',
        )
        self.assertEqual(patched.status_code, 200)
        self.assertEqual(Reservoir.objects.get(pk=rid).texnik_xolati, 'Nosoz')

        deleted = self.client.delete(f'{BASE}/yoqilgi-rezervuar/{rid}/')
        self.assertEqual(deleted.status_code, 204)
        self.assertEqual(Reservoir.objects.count(), 0)

    def test_unknown_section_404(self):
        self.assertEqual(self.client.get(f'{BASE}/nomalum/').status_code, 404)


class PermissionTests(APITestCase):
    payload = {'fish': 'Test', 'lavozimi': 'X', 'telefonRaqami': '+998901234567'}

    def test_guest_can_read_but_not_write(self):
        self.assertEqual(self.client.get(f'{BASE}/rahbariyat/').status_code, 200)
        self.assertEqual(self.client.post(f'{BASE}/rahbariyat/', self.payload, format='json').status_code, 401)

    def test_viewer_cannot_write(self):
        self.client.force_authenticate(user=make_user('viewer', Role.VIEWER))
        self.assertEqual(self.client.post(f'{BASE}/rahbariyat/', self.payload, format='json').status_code, 403)

    def test_guest_cannot_delete(self):
        record = Leader.objects.create(branch='toshkent', fish='A', lavozimi='B', telefon_raqami='1')
        self.assertEqual(self.client.delete(f'{BASE}/rahbariyat/{record.id}/').status_code, 401)
        self.assertTrue(Leader.objects.filter(pk=record.id).exists())

    def test_admin_stats(self):
        Leader.objects.create(branch='toshkent', fish='A', lavozimi='B', telefon_raqami='1')
        Vehicle.objects.create(
            branch='qarshi', section='maxsus-texnika', rusumi='K', turi='T', ishlab_chiqarilgan_yili=2000,
            davlat_raqami='1', texnik_xolati='Soz', haydovchisi='H',
        )
        self.assertEqual(self.client.get('/api/admin/stats/').status_code, 401)

        self.client.force_authenticate(user=make_user('boss', Role.ADMIN))
        data = self.client.get('/api/admin/stats/').json()
        self.assertEqual(data['total'], 2)
        self.assertEqual(data['branches']['toshkent']['rahbariyat'], 1)
        self.assertEqual(data['branches']['qarshi']['maxsus-texnika'], 1)
        self.assertNotIn('avtotransport', data['sections'])


class ByoxAdminTests(APITestCase):
    payload = {'fish': 'Test', 'lavozimi': 'X', 'telefonRaqami': '+998901234567'}

    def setUp(self):
        self.client.force_authenticate(user=make_user('toshkent_admin', Role.BYOX_ADMIN, 'toshkent'))

    def test_can_write_own_branch(self):
        response = self.client.post('/api/byox/toshkent/rahbariyat/', self.payload, format='json')
        self.assertEqual(response.status_code, 201)
        record_id = response.json()['id']
        self.assertEqual(self.client.delete(f'/api/byox/toshkent/rahbariyat/{record_id}/').status_code, 204)

    def test_cannot_write_other_branch(self):
        self.assertEqual(
            self.client.post('/api/byox/qarshi/rahbariyat/', self.payload, format='json').status_code, 403,
        )
        other = Leader.objects.create(branch='qarshi', fish='A', lavozimi='B', telefon_raqami='1')
        self.assertEqual(self.client.delete(f'/api/byox/qarshi/rahbariyat/{other.id}/').status_code, 403)
        self.assertTrue(Leader.objects.filter(pk=other.id).exists())

    def test_can_read_other_branch(self):
        self.assertEqual(self.client.get('/api/byox/qarshi/rahbariyat/').status_code, 200)

    def test_stats_only_own_branch(self):
        Leader.objects.create(branch='toshkent', fish='A', lavozimi='B', telefon_raqami='1')
        Leader.objects.create(branch='qarshi', fish='C', lavozimi='D', telefon_raqami='2')
        data = self.client.get('/api/admin/stats/').json()
        self.assertEqual(list(data['branches']), ['toshkent'])
        self.assertEqual(data['total'], 1)
