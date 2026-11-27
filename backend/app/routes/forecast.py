from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas
from app.services.forecast_service import run_forecast

router = APIRouter(prefix="/forecast", tags=["forecast"])


@router.get("/{country_iso3}/{disease_slug}", response_model=list[schemas.ForecastPoint])
def forecast(
    country_iso3: str,
    disease_slug: str,
    years: int = Query(default=5, ge=1, le=20),
    db: Session = Depends(get_db),
):
    result = run_forecast(db, country_iso3, disease_slug, forecast_years=years)
    if not result:
        raise HTTPException(
            status_code=422,
            detail="Not enough historical data to generate a forecast (minimum 5 data points required).",
        )
    return result
