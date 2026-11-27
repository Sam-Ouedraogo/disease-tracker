from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/trends", tags=["trends"])


@router.get("/{country_iso3}/{disease_slug}", response_model=list[schemas.TrendPoint])
def country_trend(
    country_iso3: str,
    disease_slug: str,
    db: Session = Depends(get_db),
):
    rows = (
        db.query(
            models.MortalityStat.year,
            models.MortalityStat.deaths,
            models.MortalityStat.deaths_per_100k,
        )
        .filter(
            models.MortalityStat.country_iso3 == country_iso3.upper(),
            models.MortalityStat.disease_slug == disease_slug,
        )
        .order_by(models.MortalityStat.year)
        .all()
    )

    return [
        schemas.TrendPoint(year=r[0], deaths=r[1], deaths_per_100k=r[2])
        for r in rows
    ]
