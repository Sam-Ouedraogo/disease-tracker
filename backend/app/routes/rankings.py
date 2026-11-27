from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/rankings", tags=["rankings"])


@router.get("/{disease_slug}", response_model=list[schemas.RankingEntry])
def country_rankings(
    disease_slug: str,
    year: int = Query(default=2019),
    metric: str = Query(default="deaths_per_100k", regex="^(deaths|deaths_per_100k)$"),
    limit: int = Query(default=50, le=200),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(
            models.MortalityStat.country_iso3,
            models.Country.name,
            models.MortalityStat.deaths,
            models.MortalityStat.deaths_per_100k,
        )
        .join(models.Country, models.Country.iso3 == models.MortalityStat.country_iso3)
        .filter(
            models.MortalityStat.disease_slug == disease_slug,
            models.MortalityStat.year == year,
            models.MortalityStat.deaths_per_100k.isnot(None),
        )
        .order_by(
            models.MortalityStat.deaths_per_100k.desc()
            if metric == "deaths_per_100k"
            else models.MortalityStat.deaths.desc()
        )
        .limit(limit)
        .all()
    )

    return [
        schemas.RankingEntry(
            rank=i + 1,
            iso3=r[0],
            country_name=r[1],
            deaths=r[2],
            deaths_per_100k=r[3],
        )
        for i, r in enumerate(rows)
    ]
