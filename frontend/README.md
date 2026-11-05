# O'zbekiston Temir Yo'llari — «Temiryo'lyonilg'ita'min» boshqarmasi

React + TypeScript + Vite + Tailwind CSS 4 asosidagi rasmiy sayt maketi.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build
npm run preview  # build natijasini ko'rish
npm run lint     # oxlint
```

## Loyiha strukturasi

```
src/
├── main.tsx              # kirish nuqtasi
├── App.tsx               # routing + skroll boshqaruvi + document.title
├── index.css             # dizayn tokenlari (@theme) va komponent klasslari
│
├── data/                 # BARCHA matn va ro'yxatlar shu yerda
│   ├── site.ts           # brend, aloqa ma'lumotlari, ijtimoiy tarmoqlar
│   ├── navigation.ts     # ROUTES, navbar/footer menyulari
│   ├── org.ts            # tashkiliy tuzilma daraxti + hisoblanadigan statistika
│   ├── branchSections.ts # BYOX yo'nalishlari (Rahbariyat, Avtotransportlar, ...) va forma maydonlari
│   └── content.ts        # bo'limlar kontenti (features, divisions, open data)
│
├── lib/
│   ├── router.ts         # hash-router (useLocation, navigate, isRouteActive)
│   └── cn.ts             # shartli class nomlarini birlashtirish
│
├── hooks/
│   ├── useScrollPosition.ts  # rAF bilan siqilgan scroll kuzatuvi
│   ├── useActiveSection.ts   # IntersectionObserver — navbardagi faol bo'lim
│   └── useReveal.ts          # skroll bilan ochiladigan animatsiya
│
├── components/
│   ├── layout/           # Layout, Navbar, Footer
│   ├── ui/               # qayta ishlatiladigan primitivlar
│   ├── sections/         # bosh sahifa bo'limlari
│   └── org/              # OrgChart (sxema), BranchDetail (BYOX sahifasi),
│                         # BranchSectionForm (yo'nalish bo'yicha kiritish formasi)
│
└── pages/                # HomePage, OrgChartPage, NotFoundPage
```

### Asosiy qoida

Matn va ro'yxatlar **faqat `src/data/` ichida** turadi. Masalan navbardagi
«Tarkibiy tuzilmalar» menyusi `data/org.ts` dagi `orgBranches` dan quriladi —
shu sababli menyu va sxema hech qachon bir-biridan farq qilmaydi.
Yangi bo'lim qo'shish uchun `data/org.ts` ga bitta obyekt qo'shish yetarli.

## Routing

Hash-router ishlatiladi (server sozlamasi talab qilmaydi):

| Manzil                  | Natija                                   |
| ----------------------- | ---------------------------------------- |
| `#/`                    | bosh sahifa                              |
| `#aloqa`                | bosh sahifa + `aloqa` bo'limiga skroll   |
| `#/tarkibiy`            | to'liq tashkiliy sxema                   |
| `#/tarkibiy/buxoro`     | sxema, «Buxoro BYOX» ajratib ko'rsatiladi |
| boshqa har qanday       | 404 sahifasi                             |

Kelishuv: `#/` bilan boshlanadigan manzil — **sahifa**, qolgani — **bosh
sahifadagi bo'lim langari**. Shu bois oddiy `<a href="#aloqa">` boshqa
sahifadan ham to'g'ri ishlaydi.

## Dizayn tizimi

Ranglar, soyalar va shriftlar `src/index.css` dagi `@theme` blokida
e'lon qilingan (Tailwind 4 uslubi — alohida `tailwind.config.js` kerak emas).

- `primary-50…950` — brend ko'k rangi (#005BAC)
- `accent-50…700` — oltin/sariq urg'u rangi
- `surface`, `surface-muted`, `surface-sunken` — fon qatlamlari
- Tayyor klasslar: `.btn-primary`, `.btn-accent`, `.btn-secondary`,
  `.btn-on-dark`, `.card`, `.card-hover`, `.badge`, `.nav-link`, `.reveal`

`prefers-reduced-motion` yoqilgan bo'lsa barcha animatsiyalar o'chadi.
