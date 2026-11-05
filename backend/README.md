# Backend — BYOX ma'lumotlari API (Django + DRF)

`#/tarkibiy/<byox>` sahifasidagi formalar (Rahbariyat, Avtotransportlar, Maxsus texnikalar,
Yoqilg'i rezervuarlari) shu backendga saqlanadi. Katta hajmdagi ma'lumotlarga tayyor:
ro'yxatlar sahifalab beriladi, qidiruv/saralash/filtr backendda bajariladi.

## Ishga tushirish (lokal)

```
start.cmd            (yoki ildizdan start-backend.cmd)
```
venv yaratadi, kutubxonalarni o'rnatadi, migratsiyalarni bajaradi, 8000-portda ishga tushadi.
Frontend (Vite, 5173) `/api` va `/uploads` so'rovlarini shu portga proxy qiladi.

Admin panel: http://localhost:8000/admin/ — foydalanuvchi yaratish: `python manage.py createsuperuser`
Testlar: `python manage.py test`

## Rollar va kirish

| Rol | Kim | Huquqlar |
|---|---|---|
| **Bosh admin** (`admin`) | Nabijon | Barcha BYOX ma'lumotlari, statistika, Django admin panel |
| **BYOX admini** (`byox_admin`) | har bir BYOX uchun alohida | Faqat o'z BYOX'i ma'lumotlarini qo'shish/o'zgartirish/o'chirish |
| Mehmon / `viewer` | qolganlar | Faqat ko'rish |

Hamma bitta joydan — saytdagi login oynasi (navbardagi foydalanuvchi ikonkasi) orqali kiradi,
so'ng `#/admin` sahifasi ochiladi. Parollar bazada faqat hash ko'rinishida saqlanadi.

**Bosh admin yaratish / parolini almashtirish** (serverda ham shu buyruq):
```
python manage.py ensure_admin --login Nabijon          # parol so'raladi
```

**BYOX admini qo'shish** — ikki usul:
```
python manage.py ensure_admin --login toshkent_admin --byox toshkent   # toshkent | qarshi | buxoro | miskin
```
yoki Django admin panel: *Users → Add user* → login/parol → saqlash → pastdagi **Rol** blokida
«BYOX admini» va BYOX ni tanlash → saqlash. Parolni almashtirish va bloklash (*Active* belgisini
olib tashlash) ham shu panelda.

Login: `POST /api/auth/login/ {login, parol}` → `{token, user}`; keyingi so'rovlarda
`Authorization: Token <token>`. Bir IP'dan daqiqasiga 10 tadan ortiq urinish bloklanadi (429).

## Endpointlar

`{branch}` — toshkent | qarshi | buxoro | miskin
`{section}` — rahbariyat | avtotransport | maxsus-texnika | yoqilgi-rezervuar

| Metod | Yo'l | Vazifa |
|---|---|---|
| GET | `/api/byox/{branch}/{section}/` | ro'yxat (sahifalangan) — hammaga ochiq |
| POST | `/api/byox/{branch}/{section}/` | qo'shish (rasm bo'lsa multipart) — bosh admin yoki shu BYOX admini |
| GET / PUT / PATCH / DELETE | `/api/byox/{branch}/{section}/{id}/` | bitta yozuv (o'zgartirish — adminlar) |
| GET | `/api/admin/stats/` | BYOX × bo'lim statistikasi (BYOX admini — faqat o'ziniki) |
| POST | `/api/auth/login/`, `/api/auth/logout/` | kirish / chiqish |
| GET | `/api/auth/me/` | joriy foydalanuvchi va roli |

Ro'yxat parametrlari:

| Parametr | Misol | Izoh |
|---|---|---|
| `page`, `page_size` | `?page=2&page_size=50` | sahifalash — standart 20, eng ko'pi 200; javob `{count, next, previous, results}` |
| `search` | `?search=kamaz` | bir nechta ustun bo'ylab qidiruv |
| `ordering` | `?ordering=-created_at` | saralash (snake_case ustun, `-` teskari) |
| filtrlar | `?texnikXolati=Soz`, `?ishlabChiqarilganYili=2000`, `?yoqilgiTuri=Dizel`, `?turi=Benzovoz`, `?lavozimi=boshliq`, `?joylashuvi=Angren` | aniq filtr (bo'limga qarab) |

JSON maydon nomlari frontenddagi `data/branchSections.ts` bilan bir xil (camelCase).
Modelga yangi ustun qo'shilsa API'da avtomatik camelCase nom bilan chiqadi.

## Ustunlar («yacheykalar»)

Formadagi asosiy maydonlardan tashqari har bir jadvalda kelajak uchun ixtiyoriy ustunlar bor
(hammasi bo'sh qoldirilsa ham bo'ladi):

- **Rahbar**: xodimRaqami, qoshimchaTelefon, email, tugilganSana, malumoti, mutaxassisligi,
  ishBoshlaganSana, oldingiIshJoyi, manzil, izoh
- **Transport** (avtotransport / maxsus texnika): dvigatelRaqami, kuzovRaqami, rangi,
  yoqilgiTuri, yoqilgiSarfi, yukKotarish, probeg, texnikKorikSanasi, sugurtaMuddati,
  balansQiymati, haydovchiTelefoni, izoh
- **Rezervuar**: joylashuvi, ishchiHajmi, qoldiq, oxirgiTozalashSanasi, keyingiKorikSanasi,
  sertifikatRaqami, masulTelefoni, izoh

Bundan tashqari har bir yozuvda **`qoshimcha`** (JSON) maydoni bor — jadvalga sig'magan
istalgan ma'lumotni `{"kalit": "qiymat"}` ko'rinishida yuborish mumkin, migratsiya kerak emas.

## Serverga joylash (deploy)

1. Kodni serverga ko'chiring (masalan `/srv/uzrailway/backend`), Python 3.12+ o'rnatilgan bo'lsin.
2. Muhit:
   ```bash
   python -m venv .venv && source .venv/bin/activate
   pip install -r requirements.txt
   cp .env.example .env    # SECRET_KEY, DEBUG=0, ALLOWED_HOSTS, CORS/CSRF manzillarini to'ldiring
   ```
3. Baza va statika:
   ```bash
   python manage.py migrate
   python manage.py collectstatic --noinput
   python manage.py ensure_admin --login Nabijon   # bosh admin (parol so'raladi)
   ```
4. Ishga tushirish (Linux):
   ```bash
   gunicorn config.wsgi -b 127.0.0.1:8000 --workers 3
   ```
   (systemd service qilib qo'yish tavsiya etiladi)
5. Nginx: `/api/`, `/admin/` va `/static/` → `127.0.0.1:8000` ga proxy; `/uploads/` ni to'g'ridan-to'g'ri
   `backend/uploads/` papkadan berish mumkin; frontendning `dist/` papkasi sayt ildizi sifatida.
6. Katta hajm uchun PostgreSQL: `.env` da `DATABASE_URL=postgresql://user:parol@localhost:5432/uzrailway`
   va `pip install psycopg[binary]`. SQLite'dan ko'chirish: `python manage.py dumpdata box1 > data.json`,
   so'ng PostgreSQL bilan `python manage.py loaddata data.json`.

## Tuzilma

```
config/    settings (muhit o'zgaruvchilari/.env orqali), urls
accounts/  rollar (Profile), login/logout/me, ruxsatlar, ensure_admin buyrug'i
box1/      models (Leader, Vehicle, Reservoir), serializers, views, admin, tests
uploads/   yuklangan rasmlar (git'ga kirmaydi)
staticfiles/  collectstatic natijasi (git'ga kirmaydi)
db.sqlite3 ma'lumotlar bazasi (standart)
```
