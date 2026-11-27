from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/world/{disease_slug}", response_model=list[schemas.WorldMapEntry])
def world_map(
    disease_slug: str,
    year: int = Query(default=2019),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(
            models.MortalityStat.country_iso3,
            models.Country.name,
            models.MortalityStat.deaths,
            models.MortalityStat.deaths_per_100k,
            models.Country.latitude,
            models.Country.longitude,
        )
        .join(models.Country, models.Country.iso3 == models.MortalityStat.country_iso3)
        .filter(
            models.MortalityStat.disease_slug == disease_slug,
            models.MortalityStat.year == year,
        )
        .all()
    )

    return [
        schemas.WorldMapEntry(
            iso3=r[0],
            country_name=r[1],
            deaths=r[2],
            deaths_per_100k=r[3],
            latitude=r[4],
            longitude=r[5],
        )
        for r in rows
    ]


@router.get("/years/{disease_slug}")
def available_years(disease_slug: str, db: Session = Depends(get_db)):
    years = (
        db.query(models.MortalityStat.year)
        .filter(models.MortalityStat.disease_slug == disease_slug)
        .distinct()
        .order_by(models.MortalityStat.year)
        .all()
    )
    return [y[0] for y in years]
