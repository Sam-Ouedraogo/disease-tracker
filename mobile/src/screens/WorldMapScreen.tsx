import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import MapView, { Marker, Heatmap, PROVIDER_GOOGLE } from "react-native-maps";
import { useDiseases, useWorldMap, useAvailableYears } from "../hooks/useQueries";
import DiseaseSelector from "../components/DiseaseSelector";
import { useNavigation } from "@react-navigation/native";

export default function WorldMapScreen() {
  const navigation = useNavigation<any>();
  const { data: diseases = [] } = useDiseases();
  const [selectedDisease, setSelectedDisease] = useState("cardiovascular");
  const [selectedYear, setSelectedYear] = useState(2019);

  const { data: mapData = [], isLoading } = useWorldMap(selectedDisease, selectedYear);
  const { data: years = [] } = useAvailableYears(selectedDisease);

  const maxDeaths = useMemo(
    () => Math.max(...mapData.map((d) => d.deaths_per_100k ?? 0), 1),
    [mapData]
  );

  const getColor = (value: number | null) => {
    if (!value) return "#44444480";
    const intensity = Math.min(value / maxDeaths, 1);
    const r = Math.round(255 * intensity);
    const g = Math.round(80 * (1 - intensity));
    const b = 60;
    return `rgba(${r},${g},${b},0.7)`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <DiseaseSelector
        diseases={diseases}
        selected={selectedDisease}
        onSelect={(slug) => {
          setSelectedDisease(slug);
          setSelectedYear(years[years.length - 1] ?? 2019);
        }}
      />

      <View style={styles.yearRow}>
        {years.slice(-8).map((y) => (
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

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color="#4f46e5" size="large" />
        </View>
      )}

      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{ latitude: 20, longitude: 0, latitudeDelta: 100, longitudeDelta: 100 }}
        mapType="satellite"
      >
        {mapData
          .filter((d) => d.latitude && d.longitude)
          .map((d) => (
            <Marker
              key={d.iso3}
              coordinate={{ latitude: d.latitude!, longitude: d.longitude! }}
              pinColor={getColor(d.deaths_per_100k)}
              onPress={() =>
                navigation.navigate("CountryDetail", {
                  iso3: d.iso3,
                  countryName: d.country_name,
                  diseaseSlug: selectedDisease,
                })
              }
            >
              <View
                style={[
                  styles.markerDot,
                  {
                    backgroundColor: getColor(d.deaths_per_100k),
                    width: Math.max(6, Math.min(20, (d.deaths_per_100k ?? 0) / maxDeaths * 20)),
                    height: Math.max(6, Math.min(20, (d.deaths_per_100k ?? 0) / maxDeaths * 20)),
                    borderRadius: 10,
                  },
                ]}
              />
            </Marker>
          ))}
      </MapView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f23" },
  map: { flex: 1 },
  yearRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 6,
    paddingVertical: 6,
  },
  yearChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#1e1e3f",
  },
  yearChipActive: { backgroundColor: "#4f46e5" },
  yearText: { color: "#aaa", fontSize: 12 },
  yearTextActive: { color: "#fff", fontWeight: "600" },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0f0f2380",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  markerDot: { opacity: 0.85 },
});
