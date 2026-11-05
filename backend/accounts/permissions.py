from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import admin_branch, can_write_branch, is_admin


class IsAnyAdmin(BasePermission):
    """Bosh admin yoki BYOX admini (admin sahifa, statistika)."""

    message = 'Bu sahifa faqat adminlar uchun.'

    def has_permission(self, request, view):
        return is_admin(request.user) or admin_branch(request.user) is not None


class CanWriteBranchOrReadOnly(BasePermission):
    """
    Ko'rish — hammaga.
    Qo'shish/o'zgartirish/o'chirish — bosh admin yoki URL'dagi BYOX ning admini.
    (Obyekt darajasida alohida tekshiruv kerak emas: queryset URL'dagi BYOX
    bo'yicha filtrlanadi, boshqa BYOX yozuvi bu yerda topilmaydi.)
    """

    message = "Bu BYOX ma'lumotlarini o'zgartirishga ruxsatingiz yo'q."

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return can_write_branch(request.user, view.kwargs.get('branch', ''))
