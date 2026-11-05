"""
Marshrutlar:  /api/byox/<branch>/<section>/        GET (ro'yxat), POST (qo'shish)
              /api/byox/<branch>/<section>/<id>/   GET, PUT, PATCH, DELETE
section: rahbariyat | avtotransport | maxsus-texnika | yoqilgi-rezervuar

Ro'yxat so'rovi katta hajmga tayyor:
  ?page=2&page_size=50   — sahifalash (standart 20, eng ko'pi 200);
                           javob: {count, next, previous, results}
  ?search=kamaz          — bir nechta ustun bo'ylab qidiruv
  ?ordering=-created_at  — saralash (snake_case ustun nomi, `-` teskari)
  ?texnikXolati=Soz      — aniq filtr (bo'limga qarab, pastdagi FILTERS)
"""
from django.db.models import Count
from django.http import Http404
from rest_framework import viewsets
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import admin_branch
from accounts.permissions import CanWriteBranchOrReadOnly, IsAnyAdmin

from .models import Leader, Reservoir, Vehicle
from .serializers import LeaderSerializer, ReservoirSerializer, VehicleSerializer


class SectionPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 200


SECTIONS = {
    'rahbariyat': {
        'model': Leader,
        'serializer': LeaderSerializer,
        'extra': {},
        'search': ['fish', 'lavozimi', 'telefon_raqami', 'mutaxassisligi', 'izoh'],
        'filters': {'lavozimi': 'lavozimi__icontains'},
    },
    'avtotransport': {
        'model': Vehicle,
        'serializer': VehicleSerializer,
        'extra': {'section': 'avtotransport'},
        'search': ['rusumi', 'turi', 'davlat_raqami', 'haydovchisi', 'dvigatel_raqami', 'kuzov_raqami', 'izoh'],
        'filters': {
            'texnikXolati': 'texnik_xolati',
            'turi': 'turi__iexact',
            'ishlabChiqarilganYili': 'ishlab_chiqarilgan_yili',
            'yoqilgiTuri': 'yoqilgi_turi__iexact',
        },
    },
    'yoqilgi-rezervuar': {
        'model': Reservoir,
        'serializer': ReservoirSerializer,
        'extra': {},
        'search': ['nomi', 'yoqilgi_turi', 'masul_shaxs', 'joylashuvi', 'sertifikat_raqami', 'izoh'],
        'filters': {
            'texnikXolati': 'texnik_xolati',
            'yoqilgiTuri': 'yoqilgi_turi__icontains',
            'ishlabChiqarilganYili': 'ishlab_chiqarilgan_yili',
            'joylashuvi': 'joylashuvi__icontains',
        },
    },
}
# Maxsus texnika avtotransport bilan bitta jadvalda, faqat `section` farq qiladi
SECTIONS['maxsus-texnika'] = {**SECTIONS['avtotransport'], 'extra': {'section': 'maxsus-texnika'}}


class SectionViewSet(viewsets.ModelViewSet):
    # Ko'rish — hammaga; qo'shish/o'zgartirish/o'chirish — bosh admin yoki shu BYOX admini
    permission_classes = [CanWriteBranchOrReadOnly]
    pagination_class = SectionPagination
    filter_backends = [SearchFilter, OrderingFilter]
    # Saralashga serializer'dagi istalgan (yozish-only bo'lmagan) ustun yaroqli
    ordering_fields = '__all__'

    def _section(self):
        try:
            return SECTIONS[self.kwargs['section']]
        except KeyError:
            raise Http404("Bunday bo'lim yo'q")

    def get_serializer_class(self):
        return self._section()['serializer']

    @property
    def search_fields(self):
        return self._section()['search']

    def get_queryset(self):
        cfg = self._section()
        queryset = cfg['model'].objects.filter(branch=self.kwargs['branch'], **cfg['extra'])
        for param, lookup in cfg['filters'].items():
            value = self.request.query_params.get(param)
            if value not in (None, ''):
                queryset = queryset.filter(**{lookup: value})
        return queryset

    def perform_create(self, serializer):
        cfg = self._section()
        serializer.save(branch=self.kwargs['branch'], **cfg['extra'])


class AdminStatsView(APIView):
    """
    GET /api/admin/stats/ — har bir BYOX va bo'lim bo'yicha yozuvlar soni.

    Bosh admin — barcha BYOX'lar; BYOX admini — faqat o'z BYOX'i.
    Javob: {"branches": {"toshkent": {"rahbariyat": 3, ...}, ...},
            "sections": {"rahbariyat": 10, ...}, "total": 42}
    """

    permission_classes = [IsAnyAdmin]

    def get(self, request):
        branches: dict[str, dict[str, int]] = {}
        sections: dict[str, int] = {}
        only = admin_branch(request.user)  # None — bosh admin (cheklovsiz)

        def scoped(queryset):
            return queryset.filter(branch=only) if only else queryset

        def add(section: str, queryset):
            for row in scoped(queryset).values('branch').annotate(n=Count('id')):
                branches.setdefault(row['branch'], {})[section] = row['n']
                sections[section] = sections.get(section, 0) + row['n']

        add('rahbariyat', Leader.objects.all())
        for section in ('avtotransport', 'maxsus-texnika'):
            add(section, Vehicle.objects.filter(section=section))
        add('yoqilgi-rezervuar', Reservoir.objects.all())

        return Response({'branches': branches, 'sections': sections, 'total': sum(sections.values())})
