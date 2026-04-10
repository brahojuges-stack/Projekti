import React from "react";
import { Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function SkillCard({ name, streak }) {
  return (
    <LinearGradient
      colors={["#1a1a1a", "#0a0a0a"]}
      style={{
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
      }}
    >
      <Text style={{ color: "#fff" }}>{name}</Text>
      <Text style={{ color: "#a855f7" }}>🔥 {streak}</Text>
    </LinearGradient>
  );
}