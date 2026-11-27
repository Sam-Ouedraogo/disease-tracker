import pandas as pd
from prophet import Prophet
from sqlalchemy.orm import Session
from app import models, schemas


def run_forecast(
    db: Session,
    country_iso3: str,
    disease_slug: str,
    forecast_years: int = 5,
) -> list[schemas.ForecastPoint]:
    rows = (
        db.query(models.MortalityStat.year, models.MortalityStat.deaths)
        .filter(
            models.MortalityStat.country_iso3 == country_iso3.upper(),
            models.MortalityStat.disease_slug == disease_slug,
            models.MortalityStat.deaths.isnot(None),
        )
        .order_by(models.MortalityStat.year)
        .all()
    )

    if len(rows) < 5:
        return []

    df = pd.DataFrame(rows, columns=["year", "deaths"])
    df["ds"] = pd.to_datetime(df["year"].astype(str))
    df = df.rename(columns={"deaths": "y"})[["ds", "y"]]

    model = Prophet(
        yearly_seasonality=False,
        weekly_seasonality=False,
        daily_seasonality=False,
        interval_width=0.95,
    )
    model.fit(df)

    last_year = df["ds"].max().year
    future_dates = pd.DataFrame(
        {"ds": pd.date_range(start=f"{last_year + 1}-01-01", periods=forecast_years, freq="YS")}
    )
    forecast = model.predict(future_dates)

    historical = [
        schemas.ForecastPoint(
            year=int(row["ds"].year),
            deaths=float(row["y"]),
            deaths_lower=float(row["y"]),
            deaths_upper=float(row["y"]),
            is_forecast=False,
        )
        for _, row in df.iterrows()
    ]

    predicted = [
        schemas.ForecastPoint(
            year=int(row["ds"].year),
            deaths=max(0.0, float(row["yhat"])),
            deaths_lower=max(0.0, float(row["yhat_lower"])),
            deaths_upper=max(0.0, float(row["yhat_upper"])),
            is_forecast=True,
        )
        for _, row in forecast.iterrows()
    ]

    return historical + predicted
