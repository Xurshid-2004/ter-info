from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import AdminStatsView, SectionViewSet

router = SimpleRouter()
router.register(r'byox/(?P<branch>[\w-]+)/(?P<section>[\w-]+)', SectionViewSet, basename='section')

urlpatterns = [
    path('admin/stats/', AdminStatsView.as_view(), name='admin-stats'),
    *router.urls,
]
