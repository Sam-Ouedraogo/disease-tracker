from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routes import diseases, stats, rankings, trends, forecast

app = FastAPI(title="Disease Tracker API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


app.include_router(diseases.router)
app.include_router(stats.router)
app.include_router(rankings.router)
app.include_router(trends.router)
app.include_router(forecast.router)


@app.get("/health")
def health():
    return {"status": "ok"}
