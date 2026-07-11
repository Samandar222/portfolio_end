from sqlalchemy import select
from sqlalchemy.orm import Session

from . import models, schemas


def create_contact_message(
    db: Session, payload: schemas.ContactMessageCreate
) -> models.ContactMessage:
    message = models.ContactMessage(
        name=payload.name, email=payload.email, message=payload.message
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


def get_messages(db: Session, skip: int = 0, limit: int = 100):
    stmt = (
        select(models.ContactMessage)
        .order_by(models.ContactMessage.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return db.scalars(stmt).all()


def mark_message_read(db: Session, message_id: int):
    message = db.get(models.ContactMessage, message_id)
    if message:
        message.is_read = True
        db.commit()
        db.refresh(message)
    return message


def delete_message(db: Session, message_id: int) -> bool:
    message = db.get(models.ContactMessage, message_id)
    if not message:
        return False
    db.delete(message)
    db.commit()
    return True


def get_projects(db: Session):
    stmt = select(models.Project).order_by(models.Project.order.asc())
    return db.scalars(stmt).all()


def get_project(db: Session, project_id: int):
    return db.get(models.Project, project_id)


def create_project(db: Session, payload: schemas.ProjectCreate) -> models.Project:
    project = models.Project(**payload.model_dump())
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def update_project(db: Session, project_id: int, payload: schemas.ProjectUpdate):
    project = db.get(models.Project, project_id)
    if not project:
        return None
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    db.commit()
    db.refresh(project)
    return project


def delete_project(db: Session, project_id: int) -> bool:
    project = db.get(models.Project, project_id)
    if not project:
        return False
    db.delete(project)
    db.commit()
    return True
