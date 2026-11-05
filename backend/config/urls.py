from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('accounts.urls')),
    path('api/', include('box1.urls')),
    # Yuklangan rasmlar — DEBUG o'chiq (server) holatida ham shu yerdan beriladi.
    # Katta yuklama kutilsa nginx'da `location /uploads/` bilan berish samaraliroq.
    re_path(r'^uploads/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
]
