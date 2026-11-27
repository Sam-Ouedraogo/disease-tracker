import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import {
  VictoryChart,
  VictoryLine,
  VictoryAxis,
  VictoryTheme,
  VictoryArea,
} from "victory-native";
import { ForecastPoint } from "../api/client";

const { width } = Dimensions.get("window");

interface Props {
  data: ForecastPoint[];
}

export default function ForecastChart({ data }: Props) {
  if (!data || data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No forecast data available</Text>
      </View>
    );
  }

  const historical = data.filter((d) => !d.is_forecast).map((d) => ({ x: d.year, y: d.deaths }));
  const forecastLine = data.filter((d) => d.is_forecast).map((d) => ({ x: d.year, y: d.deaths }));
  const confidenceBand = data
    .filter((d) => d.is_forecast)
    .map((d) => ({ x: d.year, y: d.deaths_upper, y0: d.deaths_lower }));

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Deaths Forecast (95% CI)</Text>
      <View style={styles.legend}>
        <View style={[styles.dot, { backgroundColor: "#4f46e5" }]} />
        <Text style={styles.legendText}>Historical</Text>
        <View style={[styles.dot, { backgroundColor: "#f59e0b" }]} />
        <Text style={styles.legendText}>Forecast</Text>
      </View>
      <VictoryChart
        theme={VictoryTheme.material}
        width={width - 32}
        height={240}
        padding={{ top: 10, bottom: 40, left: 65, right: 20 }}
      >
        <VictoryAxis
          style={{ tickLabels: { fill: "#aaa", fontSize: 10 }, axis: { stroke: "#333" } }}
        />
        <VictoryAxis
          dependentAxis
          style={{ tickLabels: { fill: "#aaa", fontSize: 10 }, axis: { stroke: "#333" } }}
        />
        <VictoryArea
          data={confidenceBand}
          style={{ data: { fill: "#f59e0b20", stroke: "none" } }}
        />
        <VictoryLine
          data={forecastLine}
          style={{ data: { stroke: "#f59e0b", strokeWidth: 2, strokeDasharray: "5,3" } }}
        />
        <VictoryLine
          data={historical}
          style={{ data: { stroke: "#4f46e5", strokeWidth: 2 } }}
          interpolation="monotoneX"
        />
      </VictoryChart>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#1e1e3f", borderRadius: 12, padding: 12, marginHorizontal: 16 },
  label: { color: "#aaa", fontSize: 12, marginBottom: 4 },
  legend: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: "#aaa", fontSize: 11, marginRight: 10 },
  empty: { padding: 24, alignItems: "center" },
  emptyText: { color: "#666" },
});
