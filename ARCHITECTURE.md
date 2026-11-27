# Architecture

## System Overview

```mermaid
graph TB
    subgraph Mobile["Mobile App (React Native / Expo)"]
        UI[Screens]
        RQ[React Query Cache]
        AC[API Client]
    end

    subgraph Backend["Backend (FastAPI)"]
        API[REST API]
        FS[Forecast Service\nProphet]
        DB[(PostgreSQL\nTimescaleDB)]
    end

    subgraph DataPipeline["Data Pipeline"]
        OWID[OWID Ingestion Script]
        IHME[GBD 2019 Dataset]
    end

    UI --> RQ --> AC --> API
    API --> DB
    API --> FS --> DB
    OWID --> DB
    IHME --> OWID
```

---

## Data Flow

```mermaid
sequenceDiagram
    participant App as Mobile App
    participant API as FastAPI
    participant DB as PostgreSQL
    participant P as Prophet

    App->>API: GET /diseases/
    API->>DB: SELECT * FROM diseases
    DB-->>API: disease rows
    API-->>App: [{slug, name, category}]

    App->>API: GET /stats/world/cardiovascular?year=2019
    API->>DB: JOIN mortality_stats + countries
    DB-->>API: per-country deaths
    API-->>App: [{iso3, deaths_per_100k, lat, lng}]

    App->>API: GET /forecast/USA/cardiovascular?years=5
    API->>DB: SELECT yearly deaths for USA
    DB-->>API: historical series
    API->>P: fit + predict
    P-->>API: forecast + confidence interval
    API-->>App: [{year, deaths, lower, upper, is_forecast}]
```

---

## Database Schema

```mermaid
erDiagram
    DISEASE {
        int id PK
        string slug
        string name
        string category
    }

    COUNTRY {
        int id PK
        string iso3
        string iso2
        string name
        string region
        int population
        float latitude
        float longitude
    }

    MORTALITY_STAT {
        int id PK
        string country_iso3 FK
        string disease_slug FK
        int year
        float deaths
        float deaths_per_100k
        string source
    }

    COUNTRY ||--o{ MORTALITY_STAT : "iso3"
    DISEASE ||--o{ MORTALITY_STAT : "slug"
```

---

## Mobile App Navigation

```mermaid
graph TD
    App[App.tsx\nQueryClientProvider]
    Nav[AppNavigator\nBottomTabNavigator]

    subgraph MapTab["Tab: Map"]
        WM[WorldMapScreen\nSatellite map + disease selector]
    end

    subgraph RankTab["Tab: Rankings"]
        RK[RankingsScreen\nSortable country list]
    end

    CD[CountryDetailScreen\nStats + Trend + Forecast]

    App --> Nav
    Nav --> MapTab
    Nav --> RankTab
    WM -->|tap marker| CD
    RK -->|tap row| CD
```

---

## Backend Module Structure

```mermaid
graph LR
    main[main.py] --> diseases[routes/diseases.py]
    main --> stats[routes/stats.py]
    main --> rankings[routes/rankings.py]
    main --> trends[routes/trends.py]
    main --> forecast[routes/forecast.py]

    forecast --> fs[services/forecast_service.py]
    fs --> prophet[Prophet]

    diseases & stats & rankings & trends & fs --> models[models.py]
    models --> db[(PostgreSQL)]
```

---

## Forecast Model Pipeline

```mermaid
flowchart LR
    A[Historical deaths\nper country/disease] --> B[Pandas DataFrame\nds + y columns]
    B --> C[Prophet.fit]
    C --> D[make_future_dataframe\nn periods = forecast_years]
    D --> E[Prophet.predict]
    E --> F[yhat + yhat_lower\n+ yhat_upper]
    F --> G[ForecastPoint list\nis_forecast = true]
```
