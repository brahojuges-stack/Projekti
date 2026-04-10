import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../config/firebase";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) return setError("Please fill in all fields.");
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      setError("Invalid email or password.");
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.glowCircle} />

      <View style={styles.logoArea}>
        <View style={styles.logoIcon}>
          <Text style={styles.logoSymbol}>⟋⟋</Text>
        </View>
        <Text style={styles.logoText}>
          <Text style={{ color: "#fff" }}>Skill</Text>
          <Text style={{ color: "#a855f7" }}>Track</Text>
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.formTitle}>Welcome back</Text>

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@email.com"
          placeholderTextColor="#444"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor="#444"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity onPress={handleLogin} disabled={loading}>
          <LinearGradient
            colors={["#a855f7", "#6366f1"]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.button}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Sign In</Text>}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchRow}
          onPress={() => navigation.navigate("Signup")}
        >
          <Text style={styles.switchText}>
            Don't have an account?{" "}
            <Text style={{ color: "#a855f7" }}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#070707", alignItems: "center", justifyContent: "center" },
  glowCircle: { position: "absolute", width: 280, height: 280, borderRadius: 140, backgroundColor: "#a855f7", opacity: 0.07, top: "20%" },
  logoArea: { alignItems: "center", marginBottom: 40 },
  logoIcon: { width: 64, height: 64, borderRadius: 18, backgroundColor: "#1a1a2e", borderWidth: 1, borderColor: "#a855f7", alignItems: "center", justifyContent: "center", marginBottom: 14 },
  logoSymbol: { color: "#a855f7", fontSize: 24, fontWeight: "bold" },
  logoText: { fontSize: 30, fontWeight: "bold" },
  form: { width: "88%", backgroundColor: "#111", borderRadius: 20, padding: 24, borderWidth: 1, borderColor: "#222" },
  formTitle: { color: "#fff", fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  errorBox: { backgroundColor: "#ff000020", borderRadius: 10, padding: 10, marginBottom: 14, borderWidth: 1, borderColor: "#ff0000aa" },
  errorText: { color: "#ff6666", fontSize: 13 },
  label: { color: "#777", fontSize: 12, marginBottom: 6 },
  input: { backgroundColor: "#1a1a1a", borderRadius: 12, padding: 14, color: "#fff", fontSize: 14, marginBottom: 16, borderWidth: 1, borderColor: "#2a2a2a" },
  button: { borderRadius: 12, padding: 15, alignItems: "center", marginTop: 4 },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  switchRow: { marginTop: 18, alignItems: "center" },
  switchText: { color: "#555", fontSize: 13 },
});