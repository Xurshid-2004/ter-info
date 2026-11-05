"""
JSON'da frontenddagi maydon nomlari (camelCase) ishlatiladi.

Maydonlar bitta-bitta qo'lda yozilmaydi: `CamelCaseModelSerializer`
model ustunlarini o'zi camelCase nom bilan chiqaradi (telefon_raqami →
telefonRaqami). Modelga yangi ustun qo'shilsa u API'da avtomatik paydo
bo'ladi. Model validatorlari (yil oralig'i, rasm hajmi, min qiymatlar)
DRF tomonidan o'z-o'zidan qo'llanadi.
"""
from rest_framework import serializers

from .models import Leader, Reservoir, Vehicle


def to_camel(name: str) -> str:
    """snake_case -> camelCase: ishlab_chiqarilgan_yili -> ishlabChiqarilganYili."""
    first, *rest = name.split('_')
    return first + ''.join(part.capitalize() for part in rest)


class CamelCaseModelSerializer(serializers.ModelSerializer):
    """Model maydonlarini JSON'da camelCase nomlar bilan beradigan asos."""

    def get_fields(self):
        fields = super().get_fields()
        renamed = {}
        for name, field in fields.items():
            camel = to_camel(name)
            if camel != name and field.source is None:
                field.source = name
            renamed[camel] = field
        return renamed


class LeaderSerializer(CamelCaseModelSerializer):
    class Meta:
        model = Leader
        fields = '__all__'
        read_only_fields = ['branch']


class VehicleSerializer(CamelCaseModelSerializer):
    class Meta:
        model = Vehicle
        fields = '__all__'
        read_only_fields = ['branch', 'section']


class ReservoirSerializer(CamelCaseModelSerializer):
    class Meta:
        model = Reservoir
        fields = '__all__'
        read_only_fields = ['branch']
