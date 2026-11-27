import axios from "axios";

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

export interface Disease {
  slug: string;
  name: string;
  category: string | null;
}

export interface WorldMapEntry {
  iso3: string;
  country_name: string;
  deaths: number | null;
  deaths_per_100k: number | null;
  latitude: number | null;
  longitude: number | null;
}

export interface RankingEntry {
  rank: number;
  iso3: string;
  country_name: string;
  deaths: number | null;
  deaths_per_100k: number | null;
}

export interface TrendPoint {
  year: number;
  deaths: number | null;
  deaths_per_100k: number | null;
}

export interface ForecastPoint {
  year: number;
  deaths: number;
  deaths_lower: number;
  deaths_upper: number;
  is_forecast: boolean;
}

export const fetchDiseases = (): Promise<Disease[]> =>
  api.get("/diseases/").then((r) => r.data);

export const fetchWorldMap = (diseaseSlug: string, year: number): Promise<WorldMapEntry[]> =>
  api.get(`/stats/world/${diseaseSlug}`, { params: { year } }).then((r) => r.data);

export const fetchRankings = (
  diseaseSlug: string,
  year: number,
  metric: "deaths" | "deaths_per_100k" = "deaths_per_100k"
): Promise<RankingEntry[]> =>
  api.get(`/rankings/${diseaseSlug}`, { params: { year, metric } }).then((r) => r.data);

export const fetchTrend = (iso3: string, diseaseSlug: string): Promise<TrendPoint[]> =>
  api.get(`/trends/${iso3}/${diseaseSlug}`).then((r) => r.data);

export const fetchForecast = (
  iso3: string,
  diseaseSlug: string,
  years = 5
): Promise<ForecastPoint[]> =>
  api.get(`/forecast/${iso3}/${diseaseSlug}`, { params: { years } }).then((r) => r.data);

export const fetchAvailableYears = (diseaseSlug: string): Promise<number[]> =>
  api.get(`/stats/years/${diseaseSlug}`).then((r) => r.data);
