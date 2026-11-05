"""
Admin foydalanuvchini yaratadi yoki mavjudini yangilaydi (parol va rol).

Bosh admin (barcha imtiyozlar, Django admin panel ham):
    python manage.py ensure_admin --login Nabijon

BYOX admini (faqat o'z BYOX'i ma'lumotlari):
    python manage.py ensure_admin --login toshkent_admin --byox toshkent

Parol so'raladi (ekranda ko'rinmaydi) yoki ADMIN_PASSWORD muhit o'zgaruvchisidan
olinadi. Parol bazaga faqat hash ko'rinishida yoziladi — kodda saqlanmaydi.
"""
import getpass
import os

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError

from accounts.models import BRANCH_CHOICES, Profile, Role


class Command(BaseCommand):
    help = 'Bosh admin yoki BYOX adminini yaratadi / parolini yangilaydi.'

    def add_arguments(self, parser):
        parser.add_argument('--login', required=True, help='Foydalanuvchi nomi (login)')
        parser.add_argument(
            '--byox',
            choices=[code for code, _ in BRANCH_CHOICES],
            help="BYOX admini uchun: qaysi BYOX (berilmasa — bosh admin yaratiladi)",
        )

    def handle(self, *args, login, byox=None, **options):
        password = os.environ.get('ADMIN_PASSWORD')
        if not password:
            password = getpass.getpass('Parol: ')
            if password != getpass.getpass('Parolni takrorlang: '):
                raise CommandError('Parollar bir xil emas.')

        User = get_user_model()
        user = User.objects.filter(username__iexact=login).first() or User(username=login)

        try:
            validate_password(password, user)
        except ValidationError as error:
            raise CommandError('Parol talablarga javob bermaydi: ' + ' '.join(error.messages))

        created = user.pk is None
        is_main = byox is None
        user.is_active = True
        # Django admin panel — faqat bosh admin uchun (u yerda butun baza ochiq)
        user.is_staff = is_main
        user.is_superuser = is_main
        user.set_password(password)
        user.save()

        Profile.objects.update_or_create(
            user=user,
            defaults={'role': Role.ADMIN if is_main else Role.BYOX_ADMIN, 'branch': byox or ''},
        )

        kind = 'Bosh admin' if is_main else f'{dict(BRANCH_CHOICES)[byox]} admini'
        action = 'yaratildi' if created else 'yangilandi'
        self.stdout.write(self.style.SUCCESS(f'{kind} "{user.username}" {action}.'))
