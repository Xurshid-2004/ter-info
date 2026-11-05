"""
Django sozlamalari.

Lokal ishga tushirishda hech narsa sozlash shart emas (DEBUG=1, SQLite).
Serverga joylashda qiymatlar muhit o'zgaruvchilari (yoki backend/.env fayli)
orqali beriladi — ro'yxat: backend/.env.example.
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# ------------------------------------------------------------------
# backend/.env faylini (bo'lsa) o'qish — KEY=VALUE qatorlar.
# Tashqi kutubxonasiz: serverda ham, lokalda ham bir xil ishlaydi.
# ------------------------------------------------------------------
_env_file = BASE_DIR / '.env'
if _env_file.exists():
    for _line in _env_file.read_text(encoding='utf-8').splitlines():
        _line = _line.strip()
        if not _line or _line.startswith('#') or '=' not in _line:
            continue
        _key, _value = _line.split('=', 1)
        os.environ.setdefault(_key.strip(), _value.strip())


def env_bool(name: str, default: bool) -> bool:
    return os.environ.get(name, str(int(default))).lower() not in ('0', 'false', 'no', '')


def env_list(name: str, default: list[str]) -> list[str]:
    raw = os.environ.get(name, '')
    return [item.strip() for item in raw.split(',') if item.strip()] or default


# SECURITY: serverda albatta SECRET_KEY muhit o'zgaruvchisini bering!
SECRET_KEY = os.environ.get(
    'SECRET_KEY',
    'django-insecure-eyrhuoo_5g8z&ad+hwret5=92*i^l%(vd09#g%nqr0&fr19zg(',
)

# Serverda: DEBUG=0
DEBUG = env_bool('DEBUG', True)

ALLOWED_HOSTS = env_list('ALLOWED_HOSTS', ['localhost', '127.0.0.1', 'testserver'])

# Application definition

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'rest_framework.authtoken',
    'corsheaders',
    'accounts',
    'box1',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    # Statik fayllarni (admin CSS/JS) alohida veb-serversiz tarqatadi
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'


# ------------------------------------------------------------------
# Ma'lumotlar bazasi
# Standart — SQLite. Serverda katta hajm uchun PostgreSQL tavsiya etiladi:
#   DATABASE_URL=postgresql://user:parol@localhost:5432/uzrailway
#   (qo'shimcha: pip install psycopg[binary])
# ------------------------------------------------------------------
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

if os.environ.get('DATABASE_URL'):
    from urllib.parse import urlparse

    _u = urlparse(os.environ['DATABASE_URL'])
    DATABASES['default'] = {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': _u.path.lstrip('/'),
        'USER': _u.username,
        'PASSWORD': _u.password,
        'HOST': _u.hostname,
        'PORT': _u.port or 5432,
        # Doimiy ulanish — har so'rovda qayta ulanib o'tirmaydi
        'CONN_MAX_AGE': 60,
    }


# Password validation

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]


# Internationalization

LANGUAGE_CODE = 'uz'
TIME_ZONE = 'Asia/Tashkent'
USE_I18N = True
USE_TZ = True


# ------------------------------------------------------------------
# Statik fayllar (admin) va yuklangan rasmlar
# ------------------------------------------------------------------
STATIC_URL = 'static/'
# Serverda: python manage.py collectstatic → shu papkaga yig'iladi
STATIC_ROOT = BASE_DIR / 'staticfiles'

STORAGES = {
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    # Whitenoise siqilgan nusxalarni ham tarqatadi (gzip/brotli)
    'staticfiles': {'BACKEND': 'whitenoise.storage.CompressedStaticFilesStorage'},
}

# Yuklangan rasmlar (foto suratlar va h.k.).
# `/media/` emas — frontendning public/media/ (hero-video) bilan to'qnashmasligi uchun.
MEDIA_URL = '/uploads/'
MEDIA_ROOT = BASE_DIR / 'uploads'

# Yuklash chegaralari — rasm 5 MB (model validatori), so'rov uchun zaxira bilan 20 MB
DATA_UPLOAD_MAX_MEMORY_SIZE = 20 * 1024 * 1024
FILE_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024


# ------------------------------------------------------------------
# CORS / CSRF
# Lokal: Vite dev (5173) va preview (4173).
# Serverda saytning haqiqiy manzilini qo'shing:
#   CORS_ORIGINS=https://sayt.uz  CSRF_ORIGINS=https://sayt.uz
# ------------------------------------------------------------------
_dev_origins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
]
CORS_ALLOWED_ORIGINS = _dev_origins + env_list('CORS_ORIGINS', [])
# Dev'da Django admin panel Vite proxy (5173) orqali ham ochiladi — u yerdagi login formasi uchun
CSRF_TRUSTED_ORIGINS = (_dev_origins if DEBUG else []) + env_list('CSRF_ORIGINS', [])

# Serverda (DEBUG=0) xavfsizlik sarlavhalari
if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
    SESSION_COOKIE_SECURE = env_bool('COOKIE_SECURE', True)
    CSRF_COOKIE_SECURE = env_bool('COOKIE_SECURE', True)


REST_FRAMEWORK = {
    'DEFAULT_RENDERER_CLASSES': ['rest_framework.renderers.JSONRenderer'],
    'DEFAULT_PARSER_CLASSES': [
        'rest_framework.parsers.JSONParser',
        'rest_framework.parsers.MultiPartParser',
        'rest_framework.parsers.FormParser',
    ],
    # Frontend `Authorization: Token <kalit>` sarlavhasini yuboradi (accounts/views.py)
    'DEFAULT_AUTHENTICATION_CLASSES': ['rest_framework.authentication.TokenAuthentication'],
    'DEFAULT_THROTTLE_RATES': {
        # Login: bir IP'dan daqiqasiga 10 urinish — parol terib ko'rishdan himoya
        'login': '10/min',
    },
}

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
