import re
import uuid
from pathlib import Path

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from . import crud, models, schemas
from .config import get_settings
from .database import Base, SessionLocal, engine, get_db
from .notifications import notify_new_contact_message

settings = get_settings()

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED_IMAGE_TYPES = {"image/png", "image/jpeg", "image/webp", "image/gif"}
MAX_UPLOAD_SIZE = 5 * 1024 * 1024  # 5 MB

# Create tables on startup (fine for a small portfolio project; use Alembic
# migrations if this ever grows into something bigger).
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    description="Backend API for Safaraliyev Samandar's portfolio — handles the "
    "contact form and serves project data.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serves uploaded project screenshots, e.g. GET /uploads/3f9a1c2b.png
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


def require_admin(x_api_key: str = Header(default="")) -> None:
    """Very small guard for the admin-only endpoints. Pass the key in the
    `X-API-Key` header. Good enough for a personal portfolio; swap for real
    auth (JWT/OAuth) if you expose this more broadly."""
    if x_api_key != settings.admin_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@app.get("/", tags=["health"])
def root():
    return {"status": "ok", "service": settings.app_name}


@app.get("/api/health", tags=["health"])
def health_check():
    return {"status": "healthy"}


# ---------------------------------------------------------------------------
# Admin auth (used by the /admin panel's login form to verify the key
# before storing it in the browser for subsequent requests)
# ---------------------------------------------------------------------------


@app.post("/api/admin/login", tags=["admin"])
def admin_login(payload: schemas.AdminLogin):
    if payload.api_key != settings.admin_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )
    return {"ok": True}


@app.post(
    "/api/admin/upload-image",
    tags=["admin"],
    dependencies=[Depends(require_admin)],
)
async def upload_project_image(file: UploadFile = File(...)):
    """Accepts a screenshot from the admin panel, saves it, and returns the
    path to put in a project's `image` field."""
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Faqat PNG, JPEG, WEBP yoki GIF rasm fayllari qabul qilinadi.",
        )

    contents = await file.read()
    if len(contents) > MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rasm hajmi 5 MB dan oshmasligi kerak.",
        )

    extension = Path(file.filename or "").suffix.lower()
    extension = re.sub(r"[^a-z0-9.]", "", extension) or ".png"
    filename = f"{uuid.uuid4().hex}{extension}"

    with open(UPLOAD_DIR / filename, "wb") as f:
        f.write(contents)

    return {"path": f"/uploads/{filename}"}


# ---------------------------------------------------------------------------
# Contact form
# ---------------------------------------------------------------------------


@app.post(
    "/api/contact",
    response_model=schemas.ContactMessageOut,
    status_code=status.HTTP_201_CREATED,
    tags=["contact"],
)
def submit_contact_message(
    payload: schemas.ContactMessageCreate, db: Session = Depends(get_db)
):
    message = crud.create_contact_message(db, payload)
    notify_new_contact_message(message)
    return message


@app.get(
    "/api/contact/messages",
    response_model=list[schemas.ContactMessageOut],
    tags=["contact"],
    dependencies=[Depends(require_admin)],
)
def list_contact_messages(
    skip: int = 0, limit: int = 100, db: Session = Depends(get_db)
):
    """Admin-only: list submitted contact messages.
    Requires header `X-API-Key: <ADMIN_API_KEY>`."""
    return crud.get_messages(db, skip=skip, limit=limit)


@app.patch(
    "/api/contact/messages/{message_id}/read",
    response_model=schemas.ContactMessageOut,
    tags=["contact"],
    dependencies=[Depends(require_admin)],
)
def mark_read(message_id: int, db: Session = Depends(get_db)):
    message = crud.mark_message_read(db, message_id)
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    return message


@app.delete(
    "/api/contact/messages/{message_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["contact"],
    dependencies=[Depends(require_admin)],
)
def delete_message(message_id: int, db: Session = Depends(get_db)):
    deleted = crud.delete_message(db, message_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Message not found")


# ---------------------------------------------------------------------------
# Projects
# ---------------------------------------------------------------------------


@app.get("/api/projects", response_model=list[schemas.ProjectOut], tags=["projects"])
def list_projects(db: Session = Depends(get_db)):
    return crud.get_projects(db)


@app.get(
    "/api/projects/{project_id}", response_model=schemas.ProjectOut, tags=["projects"]
)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = crud.get_project(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@app.post(
    "/api/projects",
    response_model=schemas.ProjectOut,
    status_code=status.HTTP_201_CREATED,
    tags=["projects"],
    dependencies=[Depends(require_admin)],
)
def add_project(payload: schemas.ProjectCreate, db: Session = Depends(get_db)):
    return crud.create_project(db, payload)


@app.put(
    "/api/projects/{project_id}",
    response_model=schemas.ProjectOut,
    tags=["projects"],
    dependencies=[Depends(require_admin)],
)
def edit_project(
    project_id: int, payload: schemas.ProjectUpdate, db: Session = Depends(get_db)
):
    project = crud.update_project(db, project_id, payload)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@app.delete(
    "/api/projects/{project_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["projects"],
    dependencies=[Depends(require_admin)],
)
def remove_project(project_id: int, db: Session = Depends(get_db)):
    deleted = crud.delete_project(db, project_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Project not found")
