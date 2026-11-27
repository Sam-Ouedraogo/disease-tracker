from pydantic import BaseModel
from typing import Optional


class DiseaseOut(BaseModel):
    slug: str
    name: str
    category: Optional[str]

    class Config:
        from_attributes = True


class CountryOut(BaseModel):
    iso3: str
    iso2: Optional[str]
    name: str
    region: Optional[str]
    latitude: Optional[float]
    longitude: Optional[float]

    class Config:
        from_attributes = True


class WorldMapEntry(BaseModel):
    iso3: str
    country_name: str
    deaths: Optional[float]
    deaths_per_100k: Optional[float]
    latitude: Optional[float]
    longitude: Optional[float]


class RankingEntry(BaseModel):
    rank: int
    iso3: str
    country_name: str
    deaths: Optional[float]
    deaths_per_100k: Optional[float]


class TrendPoint(BaseModel):
    year: int
    deaths: Optional[float]
    deaths_per_100k: Optional[float]


class ForecastPoint(BaseModel):
    year: int
    deaths: float
    deaths_lower: float
    deaths_upper: float
    is_forecast: bool
