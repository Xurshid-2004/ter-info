"""
Foydalanuvchi rollari.

Har bir Django foydalanuvchisiga bitta `Profile` biriktiriladi (signal orqali
avtomatik). Rol saytdagi huquqlarni belgilaydi:

  admin      — bosh admin, barcha imtiyozlar: barcha BYOX ma'lumotlari,
               umumiy statistika, Django admin panel;
  byox_admin — bitta BYOX admini: faqat o'z BYOX'i ma'lumotlarini
               qo'shadi/o'zgartiradi/o'chiradi (`branch` maydoni);
  viewer     — faqat ko'rish (mehmon bilan bir xil, lekin tizimga kirgan).

Django superuser'i rolidan qat'i nazar bosh admin hisoblanadi.
"""
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models


class Role(models.TextChoices):
    ADMIN = 'admin', 'Bosh admin'
    BYOX_ADMIN = 'byox_admin', 'BYOX admini'
    VIEWER = 'viewer', "Ko'ruvchi"


# Frontenddagi `data/org.ts` → orgBranches bilan bir xil bo'lishi kerak
BRANCH_CHOICES = [
    ('toshkent', 'Toshkent BYOX'),
    ('qarshi', 'Qarshi BYOX'),
    ('buxoro', 'Buxoro BYOX'),
    ('miskin', 'Miskin BYOX'),
]


class Profile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile',
        verbose_name='Foydalanuvchi',
    )
    role = models.CharField('Rol', max_length=16, choices=Role.choices, default=Role.VIEWER)
    branch = models.CharField(
        'BYOX', max_length=64, choices=BRANCH_CHOICES, blank=True, default='',
        help_text='Faqat «BYOX admini» roli uchun — qaysi BYOX ga mas\'ul.',
    )

    class Meta:
        verbose_name = 'Profil'
        verbose_name_plural = 'Profillar'

    def clean(self):
        if self.role == Role.BYOX_ADMIN and not self.branch:
            raise ValidationError({'branch': '«BYOX admini» uchun BYOX tanlanishi shart.'})
        if self.role != Role.BYOX_ADMIN:
            self.branch = ''

    def __str__(self):
        suffix = f' — {self.get_branch_display()}' if self.branch else ''
        return f'{self.user.username} ({self.get_role_display()}{suffix})'


def _profile(user):
    return getattr(user, 'profile', None)


def _active(user) -> bool:
    return bool(user) and user.is_authenticated and user.is_active


def is_admin(user) -> bool:
    """Bosh admin (barcha imtiyozlar)."""
    if not _active(user):
        return False
    if user.is_superuser:
        return True
    profile = _profile(user)
    return profile is not None and profile.role == Role.ADMIN


def admin_branch(user) -> str | None:
    """BYOX admini bo'lsa — uning BYOX'i, aks holda None."""
    if not _active(user) or is_admin(user):
        return None
    profile = _profile(user)
    if profile and profile.role == Role.BYOX_ADMIN and profile.branch:
        return profile.branch
    return None


def can_write_branch(user, branch: str) -> bool:
    """Berilgan BYOX ma'lumotlarini o'zgartirish huquqi."""
    return is_admin(user) or admin_branch(user) == branch


def role_of(user) -> str:
    if is_admin(user):
        return Role.ADMIN
    if admin_branch(user):
        return Role.BYOX_ADMIN
    return Role.VIEWER
