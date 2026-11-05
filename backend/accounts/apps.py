from django.apps import AppConfig


class AccountsConfig(AppConfig):
    name = 'accounts'
    verbose_name = 'Foydalanuvchilar va rollar'

    def ready(self):
        from . import signals  # noqa: F401 — profilni avtomatik yaratish
