import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  collection, onSnapshot, query, where, updateDoc, doc,
} from "firebase/firestore";
import { db, auth } from "../config/firebase";

const days = ["M", "T", "W", "T", "F", "S", "S"];

export default function HomeScreen() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [minutesInput, setMinutesInput] = useState("");
  const [saving, setSaving] = useState(false);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" :
    hour < 18 ? "Good afternoon" : "Good evening";

  const todayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

 
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const q = query(collection(db, "skills"), where("uid", "==", uid));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setSkills(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const openMarkProgress = (skill) => {
    setSelectedSkill(skill);
    setMinutesInput("");
    setModalVisible(true);
  };

  const handleMarkProgress = async () => {
    if (!minutesInput || !selectedSkill) return;
    setSaving(true);
    try {
      const added = parseInt(minutesInput) || 0;
      const newDone = (selectedSkill.done || 0) + added;
      const newStreak = newDone >= (selectedSkill.goal || 30)
        ? (selectedSkill.streak || 0) + 1
        : selectedSkill.streak || 0;

      await updateDoc(doc(db, "skills", selectedSkill.id), {
        done: newDone,
        streak: newStreak,
      });

      setModalVisible(false);
      setMinutesInput("");
    } catch (e) {
      console.log("Error marking progress:", e);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#080808", alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color="#a855f7" size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

     
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting} 👋</Text>
          <Text style={styles.subGreeting}>Let's build your skills</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={{ color: "#a855f7", fontWeight: "bold" }}>
            {auth.currentUser?.displayName?.charAt(0).toUpperCase() || "U"}
          </Text>
        </View>
      </View>

     
      <View style={styles.weekRow}>
        {days.map((d, i) => (
          <View key={i} style={styles.dayDot}>
            <Text style={[styles.dayText, i === todayIndex && { color: "#a855f7" }]}>{d}</Text>
            <View style={[
              styles.checkDot,
              i === todayIndex && { backgroundColor: "#a855f720", borderWidth: 1, borderColor: "#a855f7" },
              i < todayIndex && { backgroundColor: "#a855f7" },
              i > todayIndex && { backgroundColor: "#222" },
            ]}>
              <Text style={{ fontSize: 8, color: i < todayIndex ? "#fff" : i === todayIndex ? "#a855f7" : "#444" }}>
                {i < todayIndex ? "✓" : i === todayIndex ? "•" : ""}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Today's Skills</Text>

      {skills.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🎯</Text>
          <Text style={styles.emptyText}>No skills yet!</Text>
          <Text style={styles.emptySubText}>Go to Skills tab to add your first skill</Text>
        </View>
      ) : (
        skills.map(skill => {
          const pct = skill.goal > 0
            ? Math.min(Math.round((skill.done / skill.goal) * 100), 100)
            : 0;

          return (
            <LinearGradient key={skill.id} colors={["#1c1c1c", "#111"]} style={styles.card}>
              <View style={styles.cardRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardName}>{skill.emoji} {skill.name}</Text>
                  <Text style={styles.cardCategory}>{skill.category}</Text>
                  <Text style={styles.cardGoal}>
                    Goal: {skill.goal}m / day  •  {skill.done}m today
                  </Text>
                </View>
                <View style={styles.streakCircle}>
                  <Text style={styles.streakNum}>{skill.streak || 0}</Text>
                  <Text style={styles.streakLabel}>day{"\n"}streak</Text>
                </View>
              </View>

              
              <View style={styles.progressBg}>
                <LinearGradient
                  colors={["#a855f7", "#6366f1"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[styles.progressFill, { width: `${pct}%` }]}
                />
              </View>
              <Text style={styles.pctText}>{pct}% of daily goal</Text>

              {/* Mark Progress button */}
              <TouchableOpacity
                style={styles.markBtn}
                onPress={() => openMarkProgress(skill)}
              >
                <Text style={styles.markBtnText}>Mark Progress</Text>
              </TouchableOpacity>
            </LinearGradient>
          );
        })
      )}

      <View style={{ height: 30 }} />

   
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {selectedSkill?.emoji} Mark Progress
            </Text>
            <Text style={styles.modalSubtitle}>
              {selectedSkill?.name} — {selectedSkill?.done || 0}m done today
            </Text>

            
            <Text style={styles.label}>Quick add</Text>
            <View style={styles.quickRow}>
              {["10", "15", "20", "30", "45", "60"].map(m => (
                <TouchableOpacity
                  key={m}
                  style={[styles.quickChip, minutesInput === m && styles.quickChipActive]}
                  onPress={() => setMinutesInput(m)}
                >
                  <Text style={[styles.quickChipText, minutesInput === m && { color: "#fff" }]}>
                    +{m}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            
            <Text style={styles.label}>Or enter custom minutes</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 25"
              placeholderTextColor="#444"
              keyboardType="number-pad"
              value={minutesInput}
              onChangeText={setMinutesInput}
            />

            
            {!!minutesInput && (
              <View style={styles.previewBox}>
                <Text style={styles.previewText}>
                  {selectedSkill?.done || 0}m → {(selectedSkill?.done || 0) + (parseInt(minutesInput) || 0)}m
                  {" "}
                  {(selectedSkill?.done || 0) + (parseInt(minutesInput) || 0) >= (selectedSkill?.goal || 30)
                    ? "🎉 Goal reached!"
                    : `(${selectedSkill?.goal - (selectedSkill?.done || 0) - (parseInt(minutesInput) || 0)}m remaining)`}
                </Text>
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ color: "#666" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleMarkProgress}
                disabled={saving || !minutesInput}
              >
                <LinearGradient
                  colors={["#a855f7", "#6366f1"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[styles.saveBtn, !minutesInput && { opacity: 0.5 }]}
                >
                  {saving
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={{ color: "#fff", fontWeight: "bold" }}>Save Progress</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#080808", paddingHorizontal: 20, paddingTop: 55 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  greeting: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  subGreeting: { color: "#666", fontSize: 13, marginTop: 2 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#1a1a2e", borderWidth: 1, borderColor: "#a855f7", alignItems: "center", justifyContent: "center" },
  weekRow: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "#111", borderRadius: 14, padding: 12, marginBottom: 24 },
  dayDot: { alignItems: "center", gap: 6 },
  dayText: { color: "#666", fontSize: 11 },
  checkDot: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  sectionTitle: { color: "#fff", fontSize: 18, fontWeight: "bold", marginBottom: 14 },
  card: { borderRadius: 16, padding: 16, marginBottom: 14 },
  cardRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  cardName: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  cardCategory: { color: "#666", fontSize: 12, marginTop: 2 },
  cardGoal: { color: "#555", fontSize: 11, marginTop: 6 },
  streakCircle: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: "#a855f7", alignItems: "center", justifyContent: "center" },
  streakNum: { color: "#a855f7", fontSize: 18, fontWeight: "bold" },
  streakLabel: { color: "#666", fontSize: 7, textAlign: "center" },
  progressBg: { height: 4, backgroundColor: "#222", borderRadius: 2, marginBottom: 6 },
  progressFill: { height: 4, borderRadius: 2 },
  pctText: { color: "#555", fontSize: 11, marginBottom: 12 },
  markBtn: { backgroundColor: "#a855f720", borderRadius: 10, padding: 10, alignItems: "center", borderWidth: 1, borderColor: "#a855f740" },
  markBtnText: { color: "#a855f7", fontWeight: "bold", fontSize: 13 },
  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyEmoji: { fontSize: 50, marginBottom: 16 },
  emptyText: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  emptySubText: { color: "#555", fontSize: 14, marginTop: 8, textAlign: "center" },
  modalOverlay: { flex: 1, backgroundColor: "#000000aa", justifyContent: "flex-end" },
  modalBox: { backgroundColor: "#111", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { color: "#fff", fontSize: 20, fontWeight: "bold", marginBottom: 4 },
  modalSubtitle: { color: "#666", fontSize: 13, marginBottom: 20 },
  label: { color: "#777", fontSize: 12, marginBottom: 8 },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  quickChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: "#1a1a1a", borderWidth: 1, borderColor: "#333" },
  quickChipActive: { backgroundColor: "#a855f7", borderColor: "#a855f7" },
  quickChipText: { color: "#666", fontSize: 13 },
  input: { backgroundColor: "#1a1a1a", borderRadius: 12, padding: 14, color: "#fff", fontSize: 14, marginBottom: 16, borderWidth: 1, borderColor: "#2a2a2a" },
  previewBox: { backgroundColor: "#1a1a2e", borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: "#a855f740" },
  previewText: { color: "#a855f7", fontSize: 13, textAlign: "center" },
  modalButtons: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  cancelBtn: { padding: 14 },
  saveBtn: { borderRadius: 12, paddingHorizontal: 24, paddingVertical: 14 },
});