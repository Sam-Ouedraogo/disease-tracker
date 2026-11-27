"""
Ingests cause-of-death data from Our World in Data (OWID).
Dataset: https://ourworldindata.org/causes-of-death
CSV: https://raw.githubusercontent.com/owid/owid-datasets/master/datasets/...
"""

import sys
import os
import httpx
import pandas as pd
from io import StringIO

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.database import SessionLocal, init_db
from app import models

OWID_CSV_URL = (
    "https://raw.githubusercontent.com/owid/owid-datasets/master/"
    "datasets/Global%20Burden%20of%20Disease%20Study%202019%20(GBD%202019)%20-%20IHME/"
    "Global%20Burden%20of%20Disease%20Study%202019%20(GBD%202019)%20-%20IHME.csv"
)

DISEASE_MAP = {
    "Deaths - Cardiovascular diseases - Sex: Both - Age: Age-standardized (Rate)": {
        "slug": "cardiovascular",
        "name": "Cardiovascular Diseases",
        "category": "Non-communicable",
    },
    "Deaths - Neoplasms - Sex: Both - Age: Age-standardized (Rate)": {
        "slug": "cancer",
        "name": "Cancer (Neoplasms)",
        "category": "Non-communicable",
    },
    "Deaths - Lower respiratory infections - Sex: Both - Age: Age-standardized (Rate)": {
        "slug": "lower-respiratory",
        "name": "Lower Respiratory Infections",
        "category": "Communicable",
    },
    "Deaths - HIV/AIDS - Sex: Both - Age: Age-standardized (Rate)": {
        "slug": "hiv-aids",
        "name": "HIV/AIDS",
        "category": "Communicable",
    },
    "Deaths - Malaria - Sex: Both - Age: Age-standardized (Rate)": {
        "slug": "malaria",
        "name": "Malaria",
        "category": "Communicable",
    },
    "Deaths - Diabetes mellitus - Sex: Both - Age: Age-standardized (Rate)": {
        "slug": "diabetes",
        "name": "Diabetes",
        "category": "Non-communicable",
    },
    "Deaths - Stroke - Sex: Both - Age: Age-standardized (Rate)": {
        "slug": "stroke",
        "name": "Stroke",
        "category": "Non-communicable",
    },
    "Deaths - Tuberculosis - Sex: Both - Age: Age-standardized (Rate)": {
        "slug": "tuberculosis",
        "name": "Tuberculosis",
        "category": "Communicable",
    },
}

ISO3_MAP_URL = "https://raw.githubusercontent.com/lukes/ISO-3166-Countries-with-Regional-Codes/master/all/all.csv"


def fetch_iso3_map() -> dict[str, str]:
    r = httpx.get(ISO3_MAP_URL, timeout=30)
    r.raise_for_status()
    df = pd.read_csv(StringIO(r.text))
    return dict(zip(df["name"], df["alpha-3"]))


def run():
    init_db()
    db = SessionLocal()

    print("Fetching ISO-3 country map...")
    iso3_map = fetch_iso3_map()

    print("Fetching OWID GBD dataset...")
    r = httpx.get(OWID_CSV_URL, timeout=120, follow_redirects=True)
    r.raise_for_status()
    df = pd.read_csv(StringIO(r.text))

    # Upsert diseases
    for col_name, meta in DISEASE_MAP.items():
        existing = db.query(models.Disease).filter_by(slug=meta["slug"]).first()
        if not existing:
            db.add(models.Disease(**meta))
    db.commit()

    # Upsert countries
    country_names = df["Entity"].unique()
    for name in country_names:
        iso3 = iso3_map.get(name)
        if not iso3:
            continue
        existing = db.query(models.Country).filter_by(iso3=iso3).first()
        if not existing:
            db.add(models.Country(iso3=iso3, name=name))
    db.commit()

    # Upsert mortality stats
    cols_present = [c for c in DISEASE_MAP if c in df.columns]
    inserted = 0
    for _, row in df.iterrows():
        iso3 = iso3_map.get(row["Entity"])
        if not iso3:
            continue
        year = int(row["Year"])
        for col in cols_present:
            value = row[col]
            if pd.isna(value):
                continue
            meta = DISEASE_MAP[col]
            existing = (
                db.query(models.MortalityStat)
                .filter_by(country_iso3=iso3, disease_slug=meta["slug"], year=year)
                .first()
            )
            if existing:
                existing.deaths_per_100k = float(value)
            else:
                db.add(
                    models.MortalityStat(
                        country_iso3=iso3,
                        disease_slug=meta["slug"],
                        year=year,
                        deaths_per_100k=float(value),
                        source="OWID/GBD2019",
                    )
                )
            inserted += 1

        if inserted % 5000 == 0:
            db.commit()
            print(f"  {inserted} records processed...")

    db.commit()
    db.close()
    print(f"Done. {inserted} records upserted.")


if __name__ == "__main__":
    run()
