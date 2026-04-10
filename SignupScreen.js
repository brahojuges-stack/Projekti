import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView,
  Platform, ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async () => {
    if (!name || !email || !password || !confirm)
      return setError("Please fill in all fields.");
    if (password !== confirm)
      return setError("Passwords do not match.");
    if (password.length < 6)
      return setError("Password must be at least 6 characters.");

    setLoading(true);
    setError("");
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });

      // Save user profile to Firestore
      await setDoc(doc(db, "users", cred.user.uid), {
        name,
        email,
        level: 1,
        xp: 0,
        streak: 0,
        createdAt: new Date().toISOString(),
      });

      // Auth state change in App.js handles navigation
    } catch (e) {
      if (e.code === "auth/email-already-in-use")
        setError("That email is already registered.");
      else
        setError("Something went wrong. Try again.");
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#070707" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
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
          <Text style={styles.formTitle}>Create account</Text>

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {[
            { label: "Full Name", value: name, set: setName, placeholder: "Alex", secure: false, keyboard: "default" },
            { label: "Email", value: email, set: setEmail, placeholder: "you@email.com", secure: false, keyboard: "email-address" },
            { label: "Password", value: password, set: setPassword, placeholder: "Min 6 characters", secure: true, keyboard: "default" },
            { label: "Confirm Password", value: confirm, set: setConfirm, placeholder: "Repeat password", secure: true, keyboard: "default" },
          ].map(({ label, value, set, placeholder, secure, keyboard }) => (
            <View key={label}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor="#444"
                value={value}
                onChangeText={set}
                secureTextEntry={secure}
                keyboardType={keyboard}
                autoCapitalize={keyboard === "email-address" ? "none" : "words"}
              />
            </View>
          ))}

          <TouchableOpacity onPress={handleSignup} disabled={loading}>
            <LinearGradient
              colors={["#a855f7", "#6366f1"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.button}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.buttonText}>Create Account</Text>}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchRow}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.switchText}>
              Already have an account? <Text style={{ color: "#a855f7" }}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center", paddingVertical: 60 },
  glowCircle: { position: "absolute", width: 280, height: 280, borderRadius: 140, backgroundColor: "#a855f7", opacity: 0.07, top: "10%" },
  logoArea: { alignItems: "center", marginBottom: 30 },
  logoIcon: { width: 60, height: 60, borderRadius: 16, backgroundColor: "#1a1a2e", borderWidth: 1, borderColor: "#a855f7", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  logoSymbol: { color: "#a855f7", fontSize: 22, fontWeight: "bold" },
  logoText: { fontSize: 28, fontWeight: "bold" },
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