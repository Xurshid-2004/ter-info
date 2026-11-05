from django.contrib import admin

from .models import Leader, Reservoir, Vehicle


@admin.register(Leader)
class LeaderAdmin(admin.ModelAdmin):
    list_display = ('fish', 'lavozimi', 'telefon_raqami', 'branch', 'created_at')
    list_filter = ('branch',)
    search_fields = ('fish', 'lavozimi')


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ('rusumi', 'turi', 'davlat_raqami', 'texnik_xolati', 'haydovchisi', 'section', 'branch')
    list_filter = ('branch', 'section', 'texnik_xolati')
    search_fields = ('rusumi', 'davlat_raqami', 'haydovchisi')


@admin.register(Reservoir)
class ReservoirAdmin(admin.ModelAdmin):
    list_display = ('nomi', 'yoqilgi_turi', 'sigimi', 'texnik_xolati', 'masul_shaxs', 'branch')
    list_filter = ('branch', 'texnik_xolati')
    search_fields = ('nomi', 'masul_shaxs')
