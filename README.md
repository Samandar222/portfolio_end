# Samandar Safaraliyev — Portfolio (Frontend + Backend)

Space-tematik, animatsiyali portfolio sayt. Frontend **Next.js 14** + **Three.js** + **Framer Motion** asosida, backend esa **FastAPI** + **PostgreSQL/SQLite** + **Docker** asosida qurilgan.

> Original dizayn shabloni: [sanidhyy/space-portfolio](https://github.com/sanidhyy/space-portfolio) (MIT license). Bu versiyada kontent to'liq shaxsiylashtirildi va alohida backend qo'shildi.

## Tarkibi

```
.
├── app/                    # Next.js sahifalar (App Router)
├── components/              # UI komponentlar (hero, skills, projects, contact...)
├── constants/                # Shaxsiy ma'lumotlar: skillar, loyihalar, socials
├── config/                   # Site metadata
├── public/                   # Rasmlar, video, skill iconkalar
├── backend/                  # FastAPI backend (contact form + projects API)
│   ├── app/
│   │   ├── main.py           # API endpointlar
│   │   ├── models.py         # SQLAlchemy modellar
│   │   ├── schemas.py        # Pydantic sxemalar
│   │   ├── crud.py           # DB amallari
│   │   ├── database.py       # DB ulanish
│   │   └── config.py         # Sozlamalar (.env)
│   ├── seed.py                # Loyihalarni bazaga to'ldirish skripti
│   ├── requirements.txt
│   └── Dockerfile
├── Dockerfile                 # Frontend uchun Docker image
└── docker-compose.yml          # Frontend + Backend + Postgres — bittada ishga tushirish
```

## Tezkor start (Docker bilan, tavsiya etiladi)

Docker va Docker Compose o'rnatilgan bo'lishi kerak.

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs (Swagger): http://localhost:8000/docs

Birinchi marta ishga tushirgach, loyihalarni bazaga to'ldirish uchun (ixtiyoriy, chunki frontend hozircha `constants/index.ts`dagi statik ma'lumotdan foydalanadi, lekin `/api/projects` orqali ham olish mumkin):

```bash
docker compose exec backend python seed.py
```

## Qo'lda ishga tushirish (Docker'siz)

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Backend `http://localhost:8000` da ishga tushadi. Standart holatda SQLite (`portfolio.db`) ishlatiladi — hech qanday qo'shimcha sozlash shart emas.

### 2. Frontend (Next.js)

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend `http://localhost:3000` da ochiladi.

## Backend API endpointlari

| Method | Endpoint | Tavsif |
|---|---|---|
| GET | `/api/health` | Server holatini tekshirish |
| POST | `/api/contact` | Contact formadan xabar yuborish |
| GET | `/api/contact/messages` | Xabarlar ro'yxati (admin, `X-API-Key` header talab qilinadi) |
| PATCH | `/api/contact/messages/{id}/read` | Xabarni "o'qilgan" deb belgilash (admin) |
| DELETE | `/api/contact/messages/{id}` | Xabarni o'chirish (admin) |
| GET | `/api/projects` | Loyihalar ro'yxati (DB'dan) |
| POST | `/api/projects` | Yangi loyiha qo'shish (admin) |

Admin endpointlarni chaqirish uchun so'rovga header qo'shing:
```
X-API-Key: <ADMIN_API_KEY qiymatingiz>
```

## Production'ga chiqarish

**Frontend:** Vercel yoki Netlify'ga bevosita deploy qilish mumkin (`netlify.toml` allaqachon bor). Environment variable sifatida `NEXT_PUBLIC_API_URL`ni backend production URL'ingizga o'zgartiring.

**Backend:** Har qanday Docker qo'llab-quvvatlaydigan VPS'ga (masalan sizning serveringizga), yoki Railway/Render kabi xizmatlarga `backend/Dockerfile` orqali deploy qilinadi. Production'da:
- `DATABASE_URL`ni Postgres'ga o'zgartiring
- `CORS_ORIGINS`ga frontend domeningizni qo'shing
- `ADMIN_API_KEY`ni kuchli qiymatga almashtiring

## Texnologiyalar

**Frontend:** Next.js 14, React, TypeScript, Tailwind CSS, Framer Motion, Three.js, Sonner

**Backend:** FastAPI, SQLAlchemy, PostgreSQL/SQLite, Docker, Pydantic

## Muallif

**Safaraliyev Samandar** — Backend Developer
- GitHub: [@Samandar222](https://github.com/Samandar222)
- LinkedIn: [samandar-safaraliyev](https://www.linkedin.com/in/samandar-safaraliyev-655913377/)
- Email: safaraliyevsamandar5@gmail.com

## License

MIT — asl dizayn shabloni [sanidhyy](https://github.com/sanidhyy) tomonidan yaratilgan.
