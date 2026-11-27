from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/diseases", tags=["diseases"])


@router.get("/", response_model=list[schemas.DiseaseOut])
def list_diseases(db: Session = Depends(get_db)):
    return db.query(models.Disease).order_by(models.Disease.name).all()
