"""
Kirish/chiqish (token asosida):

  POST /api/auth/login/   {login, parol}  -> {token, user}
  POST /api/auth/logout/  (token bilan)   -> 204, token bekor qilinadi
  GET  /api/auth/me/      (token bilan)   -> {user}
"""
from django.contrib.auth import authenticate, get_user_model
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import admin_branch, is_admin, role_of


def user_payload(user) -> dict:
    return {
        'id': user.id,
        'username': user.username,
        'fullName': user.get_full_name() or user.username,
        'role': role_of(user),
        # Bosh admin — barcha imtiyozlar
        'isAdmin': is_admin(user),
        # BYOX admini bo'lsa — qaysi BYOX (aks holda null)
        'branch': admin_branch(user),
    }


class LoginView(APIView):
    # Eskirgan token yuborilsa ham login ishlashi uchun autentifikatsiya o'chirilgan
    authentication_classes = []
    permission_classes = [AllowAny]
    # Parol terib ko'rish (brute-force) dan himoya — settings.DEFAULT_THROTTLE_RATES['login']
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'

    def post(self, request):
        login = str(request.data.get('login', '')).strip()
        parol = str(request.data.get('parol', ''))
        if not login or not parol:
            return Response(
                {'detail': 'Login va parol kiritilishi shart.', 'code': 'required'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Login katta-kichik harfga sezgir bo'lmasin: "nabijon" ham "Nabijon" ham ishlaydi
        match = get_user_model().objects.filter(username__iexact=login).first()
        user = authenticate(request, username=match.username if match else login, password=parol)
        if user is None:
            return Response(
                {'detail': "Login yoki parol noto'g'ri.", 'code': 'invalid_credentials'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': user_payload(user)})


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.auth is not None:
            request.auth.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'user': user_payload(request.user)})
