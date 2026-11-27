import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { Disease } from "../api/client";

interface Props {
  diseases: Disease[];
  selected: string;
  onSelect: (slug: string) => void;
}

export default function DiseaseSelector({ diseases, selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.container}
    >
      {diseases.map((d) => (
        <TouchableOpacity
          key={d.slug}
          onPress={() => onSelect(d.slug)}
          style={[styles.chip, selected === d.slug && styles.chipSelected]}
        >
          <Text style={[styles.chipText, selected === d.slug && styles.chipTextSelected]}>
            {d.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  container: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#1e1e3f",
    borderWidth: 1,
    borderColor: "#3a3a6e",
  },
  chipSelected: { backgroundColor: "#4f46e5", borderColor: "#4f46e5" },
  chipText: { color: "#aaa", fontSize: 13 },
  chipTextSelected: { color: "#fff", fontWeight: "600" },
});
