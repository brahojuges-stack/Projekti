import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";

const menuItems = [
  { icon: "🔔", label: "Reminders" },
  { icon: "🎨", label: "Themes" },
  { icon: "☁️", label: "Data & Sync" },
  { icon: "ℹ️", label: "About" },
];

export default function ProfileScreen() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const snap = await getDoc(doc(db, "users", auth.currentUser.uid));
        if (snap.exists()) {
          setProfile(snap.data());
        }
      } catch (e) {
        console.log("Error fetching profile:", e);
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.log("Sign out error:", e);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#a855f7" size="large" />
      </View>
    );
  }

  // First letter of name for avatar
  const avatarLetter = profile?.name ? profile.name.charAt(0).toUpperCase() : "?";

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Profile & Settings</Text>

      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{avatarLetter}</Text>
        </View>
        <Text style={styles.name}>{profile?.name || "User"}</Text>
        <Text style={styles.level}>
          Level {profile?.level || 1} • {profile?.xp || 0} XP
        </Text>
      </View>

      {/* Stats strip */}
      <LinearGradient colors={["#1c1c1c", "#111"]} style={styles.statsStrip}>
        {[
          ["❤️", "Skills", String(profile?.skillsCount || 10)],
          ["🔥", "Streak", String(profile?.streak || 7)],
          ["⏱️", "Hours", (profile?.totalMinutes ? Math.floor(profile.totalMinutes / 60) + "h" : "0h")],
        ].map(([icon, label, val]) => (
          <View key={label} style={styles.statItem}>
            <Text style={styles.statIcon}>{icon}</Text>
            <Text style={styles.statVal}>{val}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </LinearGradient>

      {/* Menu */}
      <LinearGradient colors={["#1c1c1c", "#111"]} style={styles.menuBox}>
        {menuItems.map((item, i) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.menuItem, i < menuItems.length - 1 && styles.menuBorder]}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </LinearGradient>

      {/* Sign Out — fixed: onPress is a prop on the component, not inside it */}
      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#080808", paddingHorizontal: 20, paddingTop: 55 },
  loadingContainer: { flex: 1, backgroundColor: "#080808", alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 24 },
  avatarSection: { alignItems: "center", marginBottom: 24 },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#1a1a2e", borderWidth: 2, borderColor: "#a855f7", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  avatarText: { color: "#a855f7", fontSize: 30, fontWeight: "bold" },
  name: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  level: { color: "#a855f7", fontSize: 13, marginTop: 4 },
  statsStrip: { flexDirection: "row", justifyContent: "space-around", borderRadius: 16, padding: 20, marginBottom: 14 },
  statItem: { alignItems: "center", gap: 4 },
  statIcon: { fontSize: 20 },
  statVal: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  statLabel: { color: "#666", fontSize: 11 },
  menuBox: { borderRadius: 16, overflow: "hidden", marginBottom: 16 },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 16, gap: 14 },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: "#222" },
  menuIcon: { fontSize: 18 },
  menuLabel: { flex: 1, color: "#ddd", fontSize: 15 },
  menuArrow: { color: "#444", fontSize: 20 },
  signOutBtn: { backgroundColor: "#1a1a1a", borderRadius: 14, padding: 16, alignItems: "center", marginBottom: 40, borderWidth: 1, borderColor: "#333" },
  signOutText: { color: "#e55", fontSize: 15, fontWeight: "bold" },
});