from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin

from .models import Profile


class ProfileInline(admin.StackedInline):
    """
    Rol va BYOX shu yerda beriladi. BYOX admini qo'shish tartibi:
    «Foydalanuvchi qo'shish» → login/parol → saqlash → pastdagi «Rol» blokida
    «BYOX admini» va kerakli BYOX ni tanlash → saqlash.
    """

    model = Profile
    can_delete = False
    verbose_name_plural = 'Rol'
    fields = ('role', 'branch')


User = get_user_model()
admin.site.unregister(User)


@admin.register(User)
class UserWithRoleAdmin(UserAdmin):
    inlines = [ProfileInline]
    list_display = ('username', 'get_full_name', 'role', 'branch', 'is_active', 'last_login')
    list_filter = ('profile__role', 'profile__branch', 'is_active')

    @admin.display(description='Rol')
    def role(self, obj):
        profile = getattr(obj, 'profile', None)
        return profile.get_role_display() if profile else '—'

    @admin.display(description='BYOX')
    def branch(self, obj):
        profile = getattr(obj, 'profile', None)
        return profile.get_branch_display() if profile and profile.branch else '—'

    def get_inline_instances(self, request, obj=None):
        # Yangi foydalanuvchi qo'shish sahifasida profil hali yo'q — inline ikkinchi qadamda chiqadi
        return super().get_inline_instances(request, obj) if obj else []
