from sqlalchemy import Column, String, Integer, Float, Date, UniqueConstraint, Index
from app.database import Base


class Disease(Base):
    __tablename__ = "diseases"

    id = Column(Integer, primary_key=True)
    slug = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=False)
    category = Column(String)


class Country(Base):
    __tablename__ = "countries"

    id = Column(Integer, primary_key=True)
    iso3 = Column(String(3), unique=True, nullable=False)
    iso2 = Column(String(2))
    name = Column(String, nullable=False)
    region = Column(String)
    population = Column(Integer)
    latitude = Column(Float)
    longitude = Column(Float)


class MortalityStat(Base):
    __tablename__ = "mortality_stats"

    id = Column(Integer, primary_key=True)
    country_iso3 = Column(String(3), nullable=False)
    disease_slug = Column(String, nullable=False)
    year = Column(Integer, nullable=False)
    deaths = Column(Float)
    deaths_per_100k = Column(Float)
    source = Column(String)

    __table_args__ = (
        UniqueConstraint("country_iso3", "disease_slug", "year"),
        Index("ix_mortality_disease_year", "disease_slug", "year"),
        Index("ix_mortality_country_disease", "country_iso3", "disease_slug"),
    )
