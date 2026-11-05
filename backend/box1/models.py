"""
BYOX bo'limlari ma'lumotlari (#/tarkibiy/<byox>).

Maydon nomlari frontenddagi `data/branchSections.ts` bilan mos keladi.
Asosiy (majburiy) maydonlardan tashqari har bir jadvalda kelajak uchun
ko'plab ixtiyoriy ustunlar ochib qo'yilgan — frontend ularni bosqichma-bosqich
to'ldirib borishi mumkin. Jadvalga sig'magan istalgan ma'lumot esa
`qoshimcha` (JSON) maydoniga yoziladi — buning uchun migratsiya kerak emas.
"""
from datetime import date

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models

TEXNIK_XOLATI = [('Soz', 'Soz'), ('Nosoz', 'Nosoz')]

#: Rasm uchun yuqori chegara — frontenddagi 5 MB bilan bir xil
MAX_RASM_HAJMI = 5 * 1024 * 1024


def validate_rasm_hajmi(file):
    if file.size > MAX_RASM_HAJMI:
        raise ValidationError('Rasm hajmi 5 MB dan oshmasligi kerak.')


def validate_yil(value):
    if not (1950 <= value <= date.today().year):
        raise ValidationError(f'Yil 1950 va {date.today().year} orasida bo‘lishi kerak.')


class BranchRecord(models.Model):
    """Umumiy ustunlar: qaysi BYOX, izoh, erkin JSON va vaqt belgilari."""

    branch = models.SlugField('BYOX', max_length=64, db_index=True)
    izoh = models.TextField('Izoh', blank=True, default='')
    # Kelajakda paydo bo'ladigan istalgan maydonlar uchun "cho'ntak":
    # frontend {"kalit": "qiymat"} ko'rinishida istalgancha ma'lumot yuboraveradi.
    qoshimcha = models.JSONField("Qo'shimcha ma'lumotlar", blank=True, default=dict)
    created_at = models.DateTimeField("Qo'shilgan", auto_now_add=True)
    updated_at = models.DateTimeField('Yangilangan', auto_now=True)

    class Meta:
        abstract = True
        ordering = ['-id']


class Leader(BranchRecord):
    # Asosiy maydonlar (frontend formasi shularni to'ldiradi)
    fish = models.CharField('F.I.SH', max_length=255)
    lavozimi = models.CharField('Lavozimi', max_length=255)
    telefon_raqami = models.CharField('Telefon raqami', max_length=32)
    foto_surati = models.ImageField(
        'Foto surati', upload_to='leaders/', blank=True, null=True,
        validators=[validate_rasm_hajmi],
    )

    # Qo'shimcha ustunlar — hammasi ixtiyoriy
    xodim_raqami = models.CharField('Xodim (tabel) raqami', max_length=64, blank=True, default='')
    qoshimcha_telefon = models.CharField("Qo'shimcha telefon", max_length=32, blank=True, default='')
    email = models.EmailField('Elektron pochta', blank=True, default='')
    tugilgan_sana = models.DateField("Tug'ilgan sana", blank=True, null=True)
    malumoti = models.CharField("Ma'lumoti", max_length=255, blank=True, default='')
    mutaxassisligi = models.CharField('Mutaxassisligi', max_length=255, blank=True, default='')
    ish_boshlagan_sana = models.DateField('Ishga kirgan sana', blank=True, null=True)
    oldingi_ish_joyi = models.CharField('Oldingi ish joyi', max_length=255, blank=True, default='')
    manzil = models.CharField('Yashash manzili', max_length=512, blank=True, default='')

    class Meta(BranchRecord.Meta):
        verbose_name = 'Rahbar'
        verbose_name_plural = 'Rahbariyat'

    def __str__(self):
        return f'{self.fish} — {self.lavozimi}'


class Vehicle(BranchRecord):
    SECTIONS = [('avtotransport', 'Avtotransport'), ('maxsus-texnika', 'Maxsus texnika')]

    section = models.CharField("Bo'lim", max_length=32, choices=SECTIONS, db_index=True)

    # Asosiy maydonlar
    rusumi = models.CharField('Rusumi', max_length=255)
    turi = models.CharField('Turi', max_length=128)
    ishlab_chiqarilgan_yili = models.PositiveIntegerField(
        'Ishlab chiqarilgan yili', validators=[validate_yil],
    )
    davlat_raqami = models.CharField('Davlat raqami', max_length=32)
    texnik_xolati = models.CharField('Texnik xolati', max_length=16, choices=TEXNIK_XOLATI)
    haydovchisi = models.CharField('Haydovchisi', max_length=255)

    # Qo'shimcha ustunlar — hammasi ixtiyoriy
    dvigatel_raqami = models.CharField('Dvigatel raqami', max_length=64, blank=True, default='')
    kuzov_raqami = models.CharField('Kuzov / shassi raqami', max_length=64, blank=True, default='')
    rangi = models.CharField('Rangi', max_length=64, blank=True, default='')
    yoqilgi_turi = models.CharField("Yoqilg'i turi", max_length=128, blank=True, default='')
    yoqilgi_sarfi = models.DecimalField(
        "Yoqilg'i sarfi, l/100km", max_digits=6, decimal_places=2,
        blank=True, null=True, validators=[MinValueValidator(0)],
    )
    yuk_kotarish = models.DecimalField(
        "Yuk ko'tarish, t", max_digits=8, decimal_places=2,
        blank=True, null=True, validators=[MinValueValidator(0)],
    )
    probeg = models.PositiveIntegerField('Probeg, km', blank=True, null=True)
    texnik_korik_sanasi = models.DateField("Texnik ko'rik sanasi", blank=True, null=True)
    sugurta_muddati = models.DateField("Sug'urta amal qilish muddati", blank=True, null=True)
    balans_qiymati = models.DecimalField(
        "Balans qiymati, so'm", max_digits=16, decimal_places=2,
        blank=True, null=True, validators=[MinValueValidator(0)],
    )
    haydovchi_telefoni = models.CharField('Haydovchi telefoni', max_length=32, blank=True, default='')

    class Meta(BranchRecord.Meta):
        verbose_name = 'Transport vositasi'
        verbose_name_plural = 'Transport vositalari'
        indexes = [models.Index(fields=['branch', 'section'], name='vehicle_branch_section')]

    def __str__(self):
        return f'{self.rusumi} {self.davlat_raqami}'


class Reservoir(BranchRecord):
    # Asosiy maydonlar
    nomi = models.CharField('Nomi / raqami', max_length=255)
    yoqilgi_turi = models.CharField("Yoqilg'i turi", max_length=128)
    sigimi = models.DecimalField(
        "Sig'imi, m³", max_digits=12, decimal_places=2, validators=[MinValueValidator(0)],
    )
    ishlab_chiqarilgan_yili = models.PositiveIntegerField(
        'Ishlab chiqarilgan yili', validators=[validate_yil],
    )
    texnik_xolati = models.CharField('Texnik xolati', max_length=16, choices=TEXNIK_XOLATI)
    masul_shaxs = models.CharField("Mas'ul shaxs", max_length=255)

    # Qo'shimcha ustunlar — hammasi ixtiyoriy
    joylashuvi = models.CharField('Joylashuvi (YO / hudud)', max_length=255, blank=True, default='')
    ishchi_hajmi = models.DecimalField(
        'Ishchi hajmi, m³', max_digits=12, decimal_places=2,
        blank=True, null=True, validators=[MinValueValidator(0)],
    )
    qoldiq = models.DecimalField(
        "Joriy qoldiq, m³", max_digits=12, decimal_places=2,
        blank=True, null=True, validators=[MinValueValidator(0)],
    )
    oxirgi_tozalash_sanasi = models.DateField('Oxirgi tozalash sanasi', blank=True, null=True)
    keyingi_korik_sanasi = models.DateField("Keyingi ko'rik sanasi", blank=True, null=True)
    sertifikat_raqami = models.CharField('Sertifikat raqami', max_length=128, blank=True, default='')
    masul_telefoni = models.CharField("Mas'ul shaxs telefoni", max_length=32, blank=True, default='')

    class Meta(BranchRecord.Meta):
        verbose_name = 'Rezervuar'
        verbose_name_plural = 'Rezervuarlar'

    def __str__(self):
        return self.nomi
