import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { useDiseases, useRankings, useAvailableYears } from "../hooks/useQueries";
import DiseaseSelector from "../components/DiseaseSelector";
import { useNavigation } from "@react-navigation/native";

type Metric = "deaths_per_100k" | "deaths";

export default function RankingsScreen() {
  const navigation = useNavigation<any>();
  const { data: diseases = [] } = useDiseases();
  const [selectedDisease, setSelectedDisease] = useState("cardiovascular");
  const [selectedYear, setSelectedYear] = useState(2019);
  const [metric, setMetric] = useState<Metric>("deaths_per_100k");

  const { data: rankings = [], isLoading } = useRankings(selectedDisease, selectedYear, metric);
  const { data: years = [] } = useAvailableYears(selectedDisease);

  const maxValue = rankings[0]
    ? metric === "deaths_per_100k"
      ? (rankings[0].deaths_per_100k ?? 1)
      : (rankings[0].deaths ?? 1)
    : 1;

  return (
    <SafeAreaView style={styles.container}>
      <DiseaseSelector
        diseases={diseases}
        selected={selectedDisease}
        onSelect={setSelectedDisease}
      />

      <View style={styles.controls}>
        <View style={styles.metricToggle}>
          {(["deaths_per_100k", "deaths"] as Metric[]).map((m) => (
            <TouchableOpacity
              key={m}
              onPress={() => setMetric(m)}
              style={[styles.toggle, metric === m && styles.toggleActive]}
            >
              <Text style={[styles.toggleText, metric === m && styles.toggleTextActive]}>
                {m === "deaths_per_100k" ? "Per 100k" : "Total"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.yearRow}>
          {years.slice(-5).map((y) => (
            <TouchableOpacity
              key={y}
              onPress={() => setSelectedYear(y)}
              style={[styles.yearChip, selectedYear === y && styles.yearChipActive]}
            >
              <Text style={[styles.yearText, selectedYear === y && styles.yearTextActive]}>
                {y}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color="#4f46e5" size="large" />
      ) : (
        <FlatList
          data={rankings}
          keyExtractor={(item) => item.iso3}
          renderItem={({ item }) => {
            const value =
              metric === "deaths_per_100k" ? (item.deaths_per_100k ?? 0) : (item.deaths ?? 0);
            const barWidth = `${Math.round((value / maxValue) * 100)}%` as any;

            return (
              <TouchableOpacity
                style={styles.row}
                onPress={() =>
                  navigation.navigate("CountryDetail", {
                    iso3: item.iso3,
                    countryName: item.country_name,
                    diseaseSlug: selectedDisease,
                  })
                }
              >
                <Text style={styles.rank}>{item.rank}</Text>
                <View style={styles.rowContent}>
                  <View style={styles.rowHeader}>
                    <Text style={styles.country}>{item.country_name}</Text>
                    <Text style={styles.value}>
                      {value.toFixed(metric === "deaths_per_100k" ? 1 : 0)}
                    </Text>
                  </View>
                  <View style={styles.barBg}>
                    <View style={[styles.bar, { width: barWidth }]} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f23" },
  controls: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  metricToggle: { flexDirection: "row", backgroundColor: "#1e1e3f", borderRadius: 8, padding: 3 },
  toggle: { flex: 1, paddingVertical: 6, borderRadius: 6, alignItems: "center" },
  toggleActive: { backgroundColor: "#4f46e5" },
  toggleText: { color: "#aaa", fontSize: 13 },
  toggleTextActive: { color: "#fff", fontWeight: "600" },
  yearRow: { flexDirection: "row", gap: 6 },
  yearChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: "#1e1e3f" },
  yearChipActive: { backgroundColor: "#4f46e5" },
  yearText: { color: "#aaa", fontSize: 12 },
  yearTextActive: { color: "#fff", fontWeight: "600" },
  row: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 10, alignItems: "center" },
  rank: { width: 30, color: "#666", fontSize: 13 },
  rowContent: { flex: 1 },
  rowHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  country: { color: "#fff", fontSize: 14 },
  value: { color: "#4f46e5", fontSize: 14, fontWeight: "600" },
  barBg: { height: 4, backgroundColor: "#1e1e3f", borderRadius: 2 },
  bar: { height: 4, backgroundColor: "#4f46e580", borderRadius: 2 },
});
