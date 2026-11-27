import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { VictoryChart, VictoryLine, VictoryAxis, VictoryTheme, VictoryArea } from "victory-native";
import { TrendPoint } from "../api/client";

const { width } = Dimensions.get("window");

interface Props {
  data: TrendPoint[];
  metric: "deaths" | "deaths_per_100k";
}

export default function TrendChart({ data, metric }: Props) {
  const chartData = data
    .filter((d) => d[metric] != null)
    .map((d) => ({ x: d.year, y: d[metric] as number }));

  if (chartData.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No trend data available</Text>
      </View>
    );
  }

  const label = metric === "deaths_per_100k" ? "Deaths per 100k" : "Total Deaths";

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <VictoryChart
        theme={VictoryTheme.material}
        width={width - 32}
        height={220}
        padding={{ top: 10, bottom: 40, left: 60, right: 20 }}
      >
        <VictoryAxis
          style={{ tickLabels: { fill: "#aaa", fontSize: 10 }, axis: { stroke: "#333" } }}
          tickFormat={(t) => `${t}`}
        />
        <VictoryAxis
          dependentAxis
          style={{ tickLabels: { fill: "#aaa", fontSize: 10 }, axis: { stroke: "#333" } }}
        />
        <VictoryArea
          data={chartData}
          style={{ data: { fill: "#4f46e520", stroke: "#4f46e5", strokeWidth: 2 } }}
          interpolation="monotoneX"
        />
      </VictoryChart>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#1e1e3f", borderRadius: 12, padding: 12, margin: 16 },
  label: { color: "#aaa", fontSize: 12, marginBottom: 4 },
  empty: { padding: 24, alignItems: "center" },
  emptyText: { color: "#666" },
});
