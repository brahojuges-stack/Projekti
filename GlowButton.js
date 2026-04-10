import React from "react";
import { Text, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function GlowButton({ title }) {
  return (
    <TouchableOpacity>
      <LinearGradient
        colors={["#a855f7", "#6366f1"]}
        style={{
          padding: 14,
          borderRadius: 12,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>
          {title}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}