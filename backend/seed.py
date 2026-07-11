"""Run once to populate the `projects` table with Samandar's real projects.

Usage (locally):
    python seed.py

Usage (inside Docker):
    docker compose exec backend python seed.py
"""

from app.database import Base, SessionLocal, engine
from app.models import Project

PROJECTS = [
    {
        "title": "Matematika Ustoz — Fullstack Platform",
        "description": (
            "Matematika o'quvchilari uchun yaratilgan fullstack ta'lim "
            "platformasi. Serverga chiqarilgan va ishlab turibdi."
        ),
        "image": "/projects/project-1.png",
        "link": "https://matematika-ustoz-fullstack.vercel.app",
        "github": "https://github.com/Samandar222/matematika-ustoz-fullstack",
        "order": 1,
    },
    {
        "title": "Online Shop — Django",
        "description": (
            "Django asosida qurilgan to'liq funksional onlayn do'kon: "
            "mahsulotlar katalogi, savatcha, buyurtmalar va admin panel."
        ),
        "image": "/projects/project-2.png",
        "link": "https://github.com/Samandar222/online_shop_django",
        "github": "https://github.com/Samandar222/online_shop_django",
        "order": 2,
    },
    {
        "title": "Blog REST API",
        "description": (
            "Blog platformasi uchun yaratilgan REST API: maqolalar, "
            "foydalanuvchilar va tokenga asoslangan autentifikatsiya."
        ),
        "image": "/projects/project-3.png",
        "link": "https://github.com/Samandar222/exam_7",
        "github": "https://github.com/Samandar222/exam_7",
        "order": 3,
    },
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(Project).count() > 0:
            print("Projects table already has data, skipping seed.")
            return
        for data in PROJECTS:
            db.add(Project(**data))
        db.commit()
        print(f"Seeded {len(PROJECTS)} projects.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
