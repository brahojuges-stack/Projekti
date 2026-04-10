import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function SplashScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.glowCircle} />

      <View style={styles.logoArea}>
        <View style={styles.logoIcon}>
          <Text style={styles.logoSymbol}>⟋⟋</Text>
        </View>
        <Text style={styles.logoText}>
          <Text style={{ color: "#fff" }}>Skill</Text>
          <Text style={{ color: "#a855f7" }}>Track</Text>
        </Text>
        <Text style={styles.tagline}>Track. Grow. Master.</Text>
      </View>

      <View style={styles.buttonArea}>
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <LinearGradient
            colors={["#a855f7", "#6366f1"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Get Started →</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.guestText}>Continue as Guest</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#070707", alignItems: "center", justifyContent: "space-between", paddingVertical: 80 },
  glowCircle: { position: "absolute", width: 300, height: 300, borderRadius: 150, backgroundColor: "#a855f7", opacity: 0.08, top: "30%", alignSelf: "center" },
  logoArea: { alignItems: "center", marginTop: 60 },
  logoIcon: { width: 70, height: 70, borderRadius: 20, backgroundColor: "#1a1a2e", borderWidth: 1, borderColor: "#a855f7", alignItems: "center", justifyContent: "center", marginBottom: 20 },
  logoSymbol: { color: "#a855f7", fontSize: 28, fontWeight: "bold" },
  logoText: { fontSize: 36, fontWeight: "bold", letterSpacing: 1 },
  tagline: { color: "#666", fontSize: 14, marginTop: 8, letterSpacing: 2 },
  buttonArea: { width: "100%", paddingHorizontal: 30, alignItems: "center", gap: 16 },
  primaryButton: { width: 300, padding: 16, borderRadius: 14, alignItems: "center" },
  primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  guestButton: { padding: 10 },
  guestText: { color: "#555", fontSize: 14 } // no trailing comma
});