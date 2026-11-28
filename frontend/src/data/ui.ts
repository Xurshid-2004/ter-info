/**
 * Interfeys matnlari — uch tilda (UZ / RU / ENG).
 *
 * Har bir yozuv `L` ko'rinishida: { uz, ru, en }. Komponentlar `useT()`
 * orqali joriy tildagisini oladi. "{n}" kabi joylar `fmt()` bilan to'ldiriladi.
 */
import type { L } from '../lib/i18n';

export const ui = {
  common: {
    officialSite: { uz: 'Rasmiy veb-sayt', ru: 'Официальный веб-сайт', en: 'Official website' },
    home: { uz: 'Bosh sahifa', ru: 'Главная', en: 'Home' },
    orgStructures: { uz: 'Tarkibiy tuzilmalar', ru: 'Структурные подразделения', en: 'Organizational structure' },
    more: { uz: 'Batafsil', ru: 'Подробнее', en: 'Learn more' },
    print: { uz: 'Chop etish', ru: 'Печать', en: 'Print' },
    all: { uz: 'Barchasi', ru: 'Все', en: 'All' },
    searchPlaceholder: { uz: 'Izlash...', ru: 'Поиск...', en: 'Search...' },
    openSearch: { uz: 'Qidiruvni ochish', ru: 'Открыть поиск', en: 'Open search' },
    closeSearch: { uz: 'Qidiruvni yopish', ru: 'Закрыть поиск', en: 'Close search' },
    login: { uz: 'Tizimga kirish', ru: 'Вход в систему', en: 'Sign in' },
    mainMenu: { uz: 'Asosiy menyu', ru: 'Основное меню', en: 'Main menu' },
    openMenu: { uz: 'Menyuni ochish', ru: 'Открыть меню', en: 'Open menu' },
    closeMenu: { uz: 'Menyuni yopish', ru: 'Закрыть меню', en: 'Close menu' },
    mainNav: { uz: 'Asosiy navigatsiya', ru: 'Основная навигация', en: 'Main navigation' },
    mobileNav: { uz: 'Mobil navigatsiya', ru: 'Мобильная навигация', en: 'Mobile navigation' },
    skipToContent: { uz: "Asosiy kontentga o'tish", ru: 'Перейти к основному содержанию', en: 'Skip to main content' },
    backToTop: { uz: 'Sahifa boshiga qaytish', ru: 'Наверх', en: 'Back to top' },
    siteLang: { uz: 'Sayt tili', ru: 'Язык сайта', en: 'Site language' },
    workingHours: { uz: 'Ish vaqti', ru: 'Время работы', en: 'Working hours' },
    pageNotFound: { uz: 'Sahifa topilmadi', ru: 'Страница не найдена', en: 'Page not found' },
  },

  hero: {
    statBranches: { uz: "Bo'lim (BYOX)", ru: 'Отделы (BYOX)', en: 'Divisions (BYOX)' },
    statUnits: { uz: 'Tarkibiy birlik', ru: 'Структурные единицы', en: 'Structural units' },
    statRegions: { uz: 'Qamrab olingan hudud', ru: 'Охваченные регионы', en: 'Regions covered' },
    scrollDown: { uz: 'Pastga aylantirish', ru: 'Прокрутить вниз', en: 'Scroll down' },
  },

  features: {
    eyebrow: { uz: 'Platforma', ru: 'Платформа', en: 'Platform' },
    title: { uz: "Asosiy yo'nalishlar", ru: 'Основные направления', en: 'Key areas' },
    description: {
      uz: "Boshqarma faoliyati, ochiq axborot resurslari va tashkiliy tuzilma bo'yicha yagona kirish nuqtasi.",
      ru: 'Единая точка доступа к деятельности управления, открытым информационным ресурсам и организационной структуре.',
      en: "A single entry point to the department's activities, open data resources and organizational structure.",
    },
  },

  about: {
    eyebrow: { uz: 'Biz haqimizda', ru: 'О нас', en: 'About us' },
    description: {
      uz: "Boshqarma temir yo'l transporti tizimida yonilg'i ta'minoti bo'yicha yagona siyosatni amalga oshiradi va mintaqaviy xo'jaliklar faoliyatini muvofiqlashtiradi.",
      ru: 'Управление реализует единую политику топливного обеспечения в системе железнодорожного транспорта и координирует деятельность региональных хозяйств.',
      en: 'The department implements a unified fuel supply policy across the railway system and coordinates the work of regional facilities.',
    },
    ctaOrg: { uz: 'Tashkiliy tuzilma', ru: 'Организационная структура', en: 'Organizational structure' },
    statRegional: { uz: "Mintaqaviy bo'lim", ru: 'Региональные отделы', en: 'Regional divisions' },
    statUnits: { uz: 'Tarkibiy birlik', ru: 'Структурные единицы', en: 'Structural units' },
    statActive: { uz: "Faol xo'jalik", ru: 'Действующие хозяйства', en: 'Active facilities' },
    statCoverage: { uz: 'Hudud qamrovi', ru: 'Охват регионов', en: 'Regional coverage' },
    points: [
      {
        uz: "Lokomotiv parkini yonilg'i-moylash materiallari bilan uzluksiz ta'minlash",
        ru: 'Бесперебойное обеспечение локомотивного парка горюче-смазочными материалами',
        en: 'Uninterrupted supply of fuel and lubricants to the locomotive fleet',
      },
      {
        uz: 'Mintaqaviy omborlar va zaxiralar ustidan yagona nazorat',
        ru: 'Единый контроль над региональными складами и запасами',
        en: 'Unified control over regional depots and reserves',
      },
      {
        uz: 'Yetkazib berish jarayonlarini raqamlashtirish va shaffoflik',
        ru: 'Цифровизация процессов поставок и прозрачность',
        en: 'Digitalization of supply processes and transparency',
      },
      {
        uz: 'Mehnat muhofazasi va ekologik xavfsizlik talablariga rioya qilish',
        ru: 'Соблюдение требований охраны труда и экологической безопасности',
        en: 'Compliance with occupational safety and environmental requirements',
      },
    ] as L[],
  },

  openData: {
    eyebrow: { uz: "Ochiq ma'lumotlar", ru: 'Открытые данные', en: 'Open data' },
    title: { uz: 'Shaffof axborot resurslari', ru: 'Прозрачные информационные ресурсы', en: 'Transparent information resources' },
    description: {
      uz: "Normativ hujjatlar, hisobotlar va kadrlar siyosati bo'yicha ochiq ma'lumotlar bir joyda.",
      ru: 'Нормативные документы, отчёты и открытые данные по кадровой политике — в одном месте.',
      en: 'Regulations, reports and open HR policy data in one place.',
    },
  },

  divisions: {
    eyebrow: { uz: 'Korxonalar', ru: 'Предприятия', en: 'Enterprises' },
    title: { uz: "Faoliyat yo'nalishlari", ru: 'Направления деятельности', en: 'Areas of activity' },
    description: {
      uz: "Boshqarma tizimidagi korxonalar va ular javobgar bo'lgan asosiy jarayonlar.",
      ru: 'Предприятия системы управления и ключевые процессы, за которые они отвечают.',
      en: 'Enterprises within the department and the key processes they are responsible for.',
    },
  },

  contact: {
    eyebrow: { uz: 'Aloqa', ru: 'Контакты', en: 'Contact' },
    title: { uz: "Biz bilan bog'laning", ru: 'Свяжитесь с нами', en: 'Get in touch' },
    description: {
      uz: 'Murojaat va takliflaringizni quyidagi manzillar orqali yuborishingiz mumkin.',
      ru: 'Вы можете направить обращения и предложения по указанным контактам.',
      en: 'You can send your inquiries and suggestions using the contacts below.',
    },
    address: { uz: 'Manzil', ru: 'Адрес', en: 'Address' },
    phone: { uz: 'Telefon', ru: 'Телефон', en: 'Phone' },
    email: { uz: 'Elektron pochta', ru: 'Электронная почта', en: 'Email' },
  },

  footer: {
    quickLinks: { uz: 'Tezkor havolalar', ru: 'Быстрые ссылки', en: 'Quick links' },
    contact: { uz: "Bog'lanish", ru: 'Контакты', en: 'Contact' },
    rights: { uz: 'Barcha huquqlar himoyalangan.', ru: 'Все права защищены.', en: 'All rights reserved.' },
    social: { uz: 'Ijtimoiy tarmoqlar', ru: 'Социальные сети', en: 'Social media' },
  },

  orgPage: {
    breadcrumb: { uz: 'Navigatsiya zanjiri', ru: 'Навигационная цепочка', en: 'Breadcrumb' },
    regionalDept: { uz: "Mintaqaviy bo'lim", ru: 'Региональный отдел', en: 'Regional division' },
    orgStructure: { uz: 'Tashkiliy tuzilma', ru: 'Организационная структура', en: 'Organizational structure' },
    unitCountLine: {
      uz: '{region} — {n} ta tarkibiy birlik.',
      ru: '{region} — структурных единиц: {n}.',
      en: '{region} — {n} structural units.',
    },
    summaryLine: {
      uz: "{b} ta mintaqaviy bo'lim va {u} ta tarkibiy birlikdan iborat yagona tuzilma.",
      ru: 'Единая структура из {b} региональных отделов и {u} структурных единиц.',
      en: 'A unified structure of {b} regional divisions and {u} structural units.',
    },
    filterAria: { uz: "Bo'limlar bo'yicha filtr", ru: 'Фильтр по отделам', en: 'Filter by division' },
    legend: {
      uz: 'Uzuq chiziqli katak — konservatsiyadagi obyekt',
      ru: 'Ячейка с пунктирной рамкой — объект на консервации',
      en: 'Dashed cell — facility under conservation',
    },
    department: { uz: 'Boshqarma', ru: 'Управление', en: 'Department' },
    viewBranch: { uz: 'Batafsil', ru: 'Подробнее', en: 'Details' },
    unitsShort: { uz: '{n} ta birlik', ru: 'Единиц: {n}', en: '{n} units' },
    legendActive: { uz: 'Faoliyatdagi obyekt', ru: 'Действующий объект', en: 'Active facility' },
  },

  branch: {
    inStructure: { uz: '{root} tarkibida', ru: 'В составе: {root}', en: 'Part of {root}' },
    statUnit: { uz: 'Tarkibiy birlik', ru: 'Структурные единицы', en: 'Structural units' },
    statActive: { uz: 'Faoliyatda', ru: 'Действующие', en: 'Active' },
    statConserved: { uz: 'Konservatsiyada', ru: 'На консервации', en: 'Under conservation' },
    statCoverage: { uz: 'Qamrov hududi', ru: 'Регионы охвата', en: 'Coverage area' },
    directions: { uz: "Yo'nalishlar", ru: 'Направления', en: 'Sections' },
    unitsTitle: { uz: 'Tarkibiy birliklar', ru: 'Структурные единицы', en: 'Structural units' },
    countPieces: { uz: '{n} ta', ru: '{n}', en: '{n}' },
    active: { uz: 'Faoliyatda', ru: 'Действует', en: 'Active' },
    conserved: { uz: 'Konservatsiyada', ru: 'На консервации', en: 'Conserved' },
    sectionOpen: { uz: "Ma'lumotlarni ko'rish", ru: 'Посмотреть данные', en: 'View data' },
    sectionClose: { uz: 'Yopish', ru: 'Закрыть', en: 'Close' },
    otherBranches: { uz: "Boshqa bo'limlar", ru: 'Другие отделы', en: 'Other divisions' },
    backendDown: {
      uz: "Backend bilan aloqa yo'q — backend/start.cmd ishga tushirilganini tekshiring",
      ru: 'Нет связи с backend — проверьте, запущен ли backend/start.cmd',
      en: 'No connection to the backend — make sure backend/start.cmd is running',
    },
    deleteFailed: { uz: "O'chirib bo'lmadi", ru: 'Не удалось удалить', en: 'Could not delete' },
  },

  form: {
    direction: { uz: "{n}-yo'nalish", ru: 'направление {n}', en: 'section {n}' },
    select: { uz: 'Tanlang', ru: 'Выберите', en: 'Select' },
    required: { uz: '— majburiy maydonlar', ru: '— обязательные поля', en: '— required fields' },
    reset: { uz: 'Tozalash', ru: 'Очистить', en: 'Clear' },
    save: { uz: 'Saqlash', ru: 'Сохранить', en: 'Save' },
    saving: { uz: 'Saqlanmoqda…', ru: 'Сохранение…', en: 'Saving…' },
    saveFailed: { uz: 'Saqlashda xatolik yuz berdi', ru: 'Ошибка при сохранении', en: 'Failed to save' },
    closeForm: { uz: 'Formani yopish', ru: 'Закрыть форму', en: 'Close form' },
    uploadTitle: { uz: 'Rasm yuklash', ru: 'Загрузить фото', en: 'Upload photo' },
    uploadHint: { uz: 'Bosing yoki faylni shu yerga tashlang', ru: 'Нажмите или перетащите файл сюда', en: 'Click or drop a file here' },
    replaceHint: { uz: '{size} · almashtirish uchun bosing', ru: '{size} · нажмите, чтобы заменить', en: '{size} · click to replace' },
    removePhoto: { uz: 'Rasmni olib tashlash', ru: 'Удалить фото', en: 'Remove photo' },
    onlyImage: {
      uz: 'Faqat rasm fayli (PNG, JPG) yuklash mumkin.',
      ru: 'Можно загрузить только изображение (PNG, JPG).',
      en: 'Only image files (PNG, JPG) can be uploaded.',
    },
    tooBig: {
      uz: 'Rasm hajmi 5 MB dan oshmasligi kerak.',
      ru: 'Размер изображения не должен превышать 5 МБ.',
      en: 'The image must not exceed 5 MB.',
    },
    telExample: { uz: 'Masalan: +998 90 123 45 67', ru: 'Например: +998 90 123 45 67', en: 'e.g. +998 90 123 45 67' },
  },

  records: {
    title: { uz: "Kiritilgan ma'lumotlar", ru: 'Введённые данные', en: 'Submitted records' },
    countLine: { uz: '{label} · {n} ta yozuv', ru: '{label} · записей: {n}', en: '{label} · {n} records' },
    shownPart: { uz: " ({m} tasi ko'rsatilgan)", ru: ' (показано: {m})', en: ' ({m} shown)' },
    refresh: { uz: 'Yangilash', ru: 'Обновить', en: 'Refresh' },
    loadMore: { uz: 'Yana yuklash ({m} / {n})', ru: 'Загрузить ещё ({m} / {n})', en: 'Load more ({m} / {n})' },
    added: { uz: "Qo'shilgan", ru: 'Добавлено', en: 'Added' },
    actions: { uz: 'Amallar', ru: 'Действия', en: 'Actions' },
    delete: { uz: "O'chirish", ru: 'Удалить', en: 'Delete' },
    confirmDelete: { uz: "Yozuv o'chirilsinmi?", ru: 'Удалить запись?', en: 'Delete this record?' },
    empty: { uz: "Hozircha ma'lumot kiritilmagan", ru: 'Данных пока нет', en: 'No records yet' },
    loading: { uz: 'Yuklanmoqda…', ru: 'Загрузка…', en: 'Loading…' },
  },

  login: {
    title: { uz: 'Tizimga kirish', ru: 'Вход в систему', en: 'Sign in' },
    username: { uz: 'Login', ru: 'Логин', en: 'Username' },
    password: { uz: 'Parol', ru: 'Пароль', en: 'Password' },
    usernamePlaceholder: { uz: 'Foydalanuvchi nomi', ru: 'Имя пользователя', en: 'Username' },
    showPassword: { uz: "Parolni ko'rsatish", ru: 'Показать пароль', en: 'Show password' },
    hidePassword: { uz: 'Parolni yashirish', ru: 'Скрыть пароль', en: 'Hide password' },
    submit: { uz: 'Kirish', ru: 'Войти', en: 'Sign in' },
    submitting: { uz: 'Kirilmoqda…', ru: 'Вход…', en: 'Signing in…' },
    close: { uz: 'Oynani yopish', ru: 'Закрыть окно', en: 'Close dialog' },
    invalid: {
      uz: "Login yoki parol noto'g'ri.",
      ru: 'Неверный логин или пароль.',
      en: 'Incorrect username or password.',
    },
    subtitle: {
      uz: "Admin hisobingiz bilan kiring",
      ru: 'Войдите с учётной записью администратора',
      en: 'Sign in with your administrator account',
    },
    capsLock: { uz: 'Caps Lock yoqilgan', ru: 'Включён Caps Lock', en: 'Caps Lock is on' },
    usernameHint: {
      uz: '«@» belgisisiz yozing',
      ru: 'Без символа «@»',
      en: 'Without the “@” sign',
    },
    forgot: {
      uz: "Parolni unutdingizmi? Bosh admin bilan bog'laning.",
      ru: 'Забыли пароль? Обратитесь к главному администратору.',
      en: 'Forgot your password? Contact the chief administrator.',
    },
    tooMany: {
      uz: "Juda ko'p urinish. Bir daqiqadan so'ng qayta urinib ko'ring.",
      ru: 'Слишком много попыток. Повторите через минуту.',
      en: 'Too many attempts. Please try again in a minute.',
    },
  },

  auth: {
    adminPanel: { uz: 'Admin panel', ru: 'Админ-панель', en: 'Admin panel' },
    logout: { uz: 'Chiqish', ru: 'Выйти', en: 'Sign out' },
    roleAdmin: { uz: 'Bosh admin', ru: 'Главный администратор', en: 'Chief administrator' },
    roleByox: { uz: '{branch} admini', ru: 'Администратор: {branch}', en: '{branch} administrator' },
    roleViewer: { uz: "Ko'ruvchi", ru: 'Наблюдатель', en: 'Viewer' },
    sessionExpired: {
      uz: 'Sessiya tugadi — qayta tizimga kiring.',
      ru: 'Сессия истекла — войдите снова.',
      en: 'Your session has expired — please sign in again.',
    },
    forbidden: {
      uz: "Bu BYOX ma'lumotlarini o'zgartirishga ruxsatingiz yo'q.",
      ru: 'У вас нет прав на изменение данных этого BYOX.',
      en: 'You are not allowed to change data of this BYOX.',
    },
    loginToEdit: {
      uz: "Ma'lumot kiritish va o'chirish faqat adminlar uchun. Admin bo'lsangiz, tizimga kiring.",
      ru: 'Добавлять и удалять данные могут только администраторы. Если вы администратор — войдите.',
      en: 'Only administrators can add or delete data. If you are one, please sign in.',
    },
    otherBranch: {
      uz: "Siz faqat {branch} ma'lumotlarini o'zgartira olasiz. Bu BYOX ma'lumotlari faqat ko'rish uchun.",
      ru: 'Вы можете изменять только данные {branch}. Данные этого BYOX доступны только для просмотра.',
      en: 'You can only change {branch} data. This BYOX is read-only for you.',
    },
  },

  admin: {
    welcome: { uz: 'Xush kelibsiz', ru: 'Добро пожаловать', en: 'Welcome' },
    subtitleMain: {
      uz: "Barcha BYOX ma'lumotlari, statistika va boshqaruv — bir joyda.",
      ru: 'Все данные BYOX, статистика и управление — в одном месте.',
      en: 'All BYOX data, statistics and management in one place.',
    },
    subtitleByox: {
      uz: "{branch} ma'lumotlarini boshqarish.",
      ru: 'Управление данными: {branch}.',
      en: 'Managing {branch} data.',
    },
    djangoAdmin: { uz: 'Django admin panel', ru: 'Django admin', en: 'Django admin' },
    statsTitle: { uz: 'Umumiy statistika', ru: 'Общая статистика', en: 'Overall statistics' },
    totalRecords: { uz: 'Jami yozuvlar', ru: 'Всего записей', en: 'Total records' },
    total: { uz: 'Jami', ru: 'Итого', en: 'Total' },
    statsError: {
      uz: "Statistikani yuklab bo'lmadi.",
      ru: 'Не удалось загрузить статистику.',
      en: 'Could not load statistics.',
    },
    manageTitle: { uz: "Ma'lumotlarni boshqarish", ru: 'Управление данными', en: 'Data management' },
    manageHint: {
      uz: "BYOX va bo'limni tanlang — ma'lumot qo'shing, ko'ring yoki o'chiring.",
      ru: 'Выберите BYOX и раздел — добавляйте, просматривайте или удаляйте данные.',
      en: 'Choose a BYOX and a section to add, view or delete data.',
    },
    noAccessTitle: {
      uz: 'Bu sahifa faqat adminlar uchun',
      ru: 'Эта страница только для администраторов',
      en: 'This page is for administrators only',
    },
    noAccessText: {
      uz: 'Admin panelga kirish uchun admin login va parolingiz bilan tizimga kiring.',
      ru: 'Чтобы открыть админ-панель, войдите с логином и паролем администратора.',
      en: 'Sign in with your administrator username and password to open the admin panel.',
    },
    noRoleText: {
      uz: "Hisobingizda admin huquqi yo'q. Boshqa login bilan kiring.",
      ru: 'У вашей учётной записи нет прав администратора. Войдите под другим логином.',
      en: 'Your account has no administrator rights. Sign in with another account.',
    },
    checking: { uz: 'Tekshirilmoqda…', ru: 'Проверка…', en: 'Checking…' },
  },

  notFound: {
    text: {
      uz: "Siz izlagan sahifa mavjud emas yoki manzili o'zgargan bo'lishi mumkin.",
      ru: 'Страница, которую вы ищете, не существует или её адрес изменился.',
      en: 'The page you are looking for does not exist or its address has changed.',
    },
    backHome: { uz: 'Bosh sahifaga qaytish', ru: 'Вернуться на главную', en: 'Back to home' },
  },
} as const;
