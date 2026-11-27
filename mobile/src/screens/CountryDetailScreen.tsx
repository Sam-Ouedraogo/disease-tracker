import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useTrend, useForecast } from "../hooks/useQueries";
import TrendChart from "../components/TrendChart";
import ForecastChart from "../components/ForecastChart";
import { useRoute } from "@react-navigation/native";

type Metric = "deaths" | "deaths_per_100k";

export default function CountryDetailScreen() {
  const route = useRoute<any>();
  const { iso3, countryName, diseaseSlug } = route.params;

  const [metric, setMetric] = useState<Metric>("deaths_per_100k");
  const [forecastYears, setForecastYears] = useState(5);

  const { data: trend = [], isLoading: trendLoading } = useTrend(iso3, diseaseSlug);
  const { data: forecast = [], isLoading: forecastLoading } = useForecast(
    iso3,
    diseaseSlug,
    forecastYears
  );

  const latest = trend[trend.length - 1];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={styles.header}>
          <Text style={styles.country}>{countryName}</Text>
          <Text style={styles.iso3}>{iso3}</Text>
          {latest && (
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>
                  {latest.deaths != null ? latest.deaths.toLocaleString(undefined, { maximumFractionDigits: 0 }) : "—"}
                </Text>
                <Text style={styles.statLabel}>Deaths ({latest.year})</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>
                  {latest.deaths_per_100k != null ? latest.deaths_per_100k.toFixed(1) : "—"}
                </Text>
                <Text style={styles.statLabel}>per 100k</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.metricToggle}>
          {(["deaths_per_100k", "deaths"] as Metric[]).map((m) => (
            <TouchableOpacity
              key={m}
              onPress={() => setMetric(m)}
              style={[styles.toggle, metric === m && styles.toggleActive]}
            >
              <Text style={[styles.toggleText, metric === m && styles.toggleTextActive]}>
                {m === "deaths_per_100k" ? "Per 100k" : "Total Deaths"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Historical Trend</Text>
        {trendLoading ? (
          <ActivityIndicator color="#4f46e5" style={{ marginTop: 20 }} />
        ) : (
          <TrendChart data={trend} metric={metric} />
        )}

        <Text style={styles.sectionTitle}>Forecast</Text>
        <View style={styles.forecastControls}>
          {[3, 5, 10].map((y) => (
            <TouchableOpacity
              key={y}
              onPress={() => setForecastYears(y)}
              style={[styles.toggle, forecastYears === y && styles.toggleActive]}
            >
              <Text style={[styles.toggleText, forecastYears === y && styles.toggleTextActive]}>
                +{y} yrs
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {forecastLoading ? (
          <ActivityIndicator color="#4f46e5" style={{ marginTop: 20 }} />
        ) : (
          <ForecastChart data={forecast} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f23" },
  header: { padding: 20, borderBottomWidth: 1, borderColor: "#1e1e3f" },
  country: { color: "#fff", fontSize: 24, fontWeight: "700" },
  iso3: { color: "#666", fontSize: 13, marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 24, marginTop: 16 },
  stat: {},
  statValue: { color: "#4f46e5", fontSize: 22, fontWeight: "700" },
  statLabel: { color: "#aaa", fontSize: 12, marginTop: 2 },
  metricToggle: {
    flexDirection: "row",
    margin: 16,
    backgroundColor: "#1e1e3f",
    borderRadius: 8,
    padding: 3,
  },
  toggle: { flex: 1, paddingVertical: 7, borderRadius: 6, alignItems: "center" },
  toggleActive: { backgroundColor: "#4f46e5" },
  toggleText: { color: "#aaa", fontSize: 13 },
  toggleTextActive: { color: "#fff", fontWeight: "600" },
  sectionTitle: { color: "#fff", fontSize: 16, fontWeight: "600", paddingHorizontal: 16, marginTop: 8 },
  forecastControls: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: "#1e1e3f",
    borderRadius: 8,
    padding: 3,
    gap: 4,
  },
});
