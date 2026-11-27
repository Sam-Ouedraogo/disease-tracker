# Disease Tracker

A mobile application for exploring global disease mortality statistics. Select a disease, view deaths by country on a world map, rank countries by mortality rate, and see historical trends with forecasts.

---

## Prerequisites

- Docker & Docker Compose
- Python 3.11+
- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator, or the Expo Go app on a physical device

---

## 1. Backend Setup

### Start the database and API

```bash
cd disease-tracker/backend

# Copy environment config
cp .env.example .env

# Start PostgreSQL (TimescaleDB) + FastAPI
docker-compose up -d
```

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

### Install Python dependencies (for local dev or data pipeline)

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

---

## 2. Seed Data

Run the ingestion script to pull GBD 2019 data from Our World in Data and populate the database.

```bash
cd disease-tracker/backend
source .venv/bin/activate
python data_pipeline/ingest_owid.py
```

This fetches disease mortality statistics for 8 diseases across all countries (1990–2019) and may take a few minutes depending on your connection.

**Diseases included:**
- Cardiovascular Diseases
- Cancer (Neoplasms)
- Lower Respiratory Infections
- HIV/AIDS
- Malaria
- Diabetes
- Stroke
- Tuberculosis

---

## 3. Mobile App Setup

```bash
cd disease-tracker/mobile

# Install dependencies
npm install

# Set the API URL (edit or create .env)
echo "EXPO_PUBLIC_API_URL=http://localhost:8000" > .env
```

### Run on iOS Simulator

```bash
npx expo start --ios
```

### Run on Android Emulator

```bash
npx expo start --android
```

### Run on physical device

```bash
npx expo start
```

Scan the QR code with the **Expo Go** app.

> **Note:** If testing on a physical device, replace `localhost` in `.env` with your machine's local IP address (e.g. `http://192.168.1.100:8000`).

---

## 4. Google Maps API Key

The world map screen uses Google Maps. Add your API key in `mobile/app.json`:

```json
"config": {
  "googleMaps": {
    "apiKey": "YOUR_GOOGLE_MAPS_API_KEY"
  }
}
```

Get a key at [console.cloud.google.com](https://console.cloud.google.com) — enable the **Maps SDK for Android** and **Maps SDK for iOS**.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/diseases/` | List all diseases |
| GET | `/stats/world/{disease}?year=2019` | Per-country deaths for world map |
| GET | `/stats/years/{disease}` | Available years for a disease |
| GET | `/rankings/{disease}?year=2019&metric=deaths_per_100k` | Countries ranked by mortality |
| GET | `/trends/{iso3}/{disease}` | Historical time series for a country |
| GET | `/forecast/{iso3}/{disease}?years=5` | Prophet-based death forecast |

---

## Project Structure

```
disease-tracker/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── models.py            # SQLAlchemy models
│   │   ├── schemas.py           # Pydantic response schemas
│   │   ├── database.py          # DB connection + init
│   │   ├── config.py            # Settings
│   │   ├── routes/              # API route handlers
│   │   └── services/            # Business logic (forecasting)
│   ├── data_pipeline/
│   │   └── ingest_owid.py       # OWID/GBD data ingestion
│   ├── docker-compose.yml
│   ├── Dockerfile
│   └── requirements.txt
└── mobile/
    ├── App.tsx                  # Root component
    ├── src/
    │   ├── api/client.ts        # Typed API client
    │   ├── hooks/useQueries.ts  # React Query hooks
    │   ├── navigation/          # Tab + stack navigators
    │   ├── screens/             # WorldMap, Rankings, CountryDetail
    │   └── components/          # DiseaseSelector, TrendChart, ForecastChart
    ├── app.json
    └── package.json
```
