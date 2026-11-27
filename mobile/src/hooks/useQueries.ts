import { useQuery } from "@tanstack/react-query";
import {
  fetchDiseases,
  fetchWorldMap,
  fetchRankings,
  fetchTrend,
  fetchForecast,
  fetchAvailableYears,
} from "../api/client";

export const useDiseases = () =>
  useQuery({ queryKey: ["diseases"], queryFn: fetchDiseases, staleTime: Infinity });

export const useWorldMap = (diseaseSlug: string, year: number) =>
  useQuery({
    queryKey: ["worldmap", diseaseSlug, year],
    queryFn: () => fetchWorldMap(diseaseSlug, year),
    enabled: !!diseaseSlug,
  });

export const useRankings = (
  diseaseSlug: string,
  year: number,
  metric: "deaths" | "deaths_per_100k"
) =>
  useQuery({
    queryKey: ["rankings", diseaseSlug, year, metric],
    queryFn: () => fetchRankings(diseaseSlug, year, metric),
    enabled: !!diseaseSlug,
  });

export const useTrend = (iso3: string, diseaseSlug: string) =>
  useQuery({
    queryKey: ["trend", iso3, diseaseSlug],
    queryFn: () => fetchTrend(iso3, diseaseSlug),
    enabled: !!iso3 && !!diseaseSlug,
  });

export const useForecast = (iso3: string, diseaseSlug: string, years: number) =>
  useQuery({
    queryKey: ["forecast", iso3, diseaseSlug, years],
    queryFn: () => fetchForecast(iso3, diseaseSlug, years),
    enabled: !!iso3 && !!diseaseSlug,
  });

export const useAvailableYears = (diseaseSlug: string) =>
  useQuery({
    queryKey: ["years", diseaseSlug],
    queryFn: () => fetchAvailableYears(diseaseSlug),
    enabled: !!diseaseSlug,
    staleTime: Infinity,
  });
