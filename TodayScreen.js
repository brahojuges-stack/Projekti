import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, ActivityIndicator, FlatList,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  collection, addDoc, onSnapshot, updateDoc,
  doc, query, where, orderBy,
} from "firebase/firestore";
import { db, auth } from "../config/firebase";

const weekDays = ["M", "T", "W", "T", "F", "S", "S"];

function getWeekDates() {
  const today = new Date();
  const day = today.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diff);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.getDate();
  });
}

export default function TodayScreen() {
  const [tasks, setTasks] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [duration, setDuration] = useState("30");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const weekDates = getWeekDates();
  const todayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const todayStr = new Date().toISOString().split("T")[0];

  // Load today's sessions
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const q = query(
      collection(db, "sessions"),
      where("uid", "==", uid),
      where("date", "==", todayStr)
    );
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setTasks(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  // Load user's skills for picker
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const q = query(collection(db, "skills"), where("uid", "==", uid));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setSkills(data);
      if (data.length > 0) setSelectedSkill(data[0]);
    });
    return unsub;
  }, []);

  const handleAddSession = async () => {
    if (!selectedSkill) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "sessions"), {
        uid: auth.currentUser.uid,
        skillId: selectedSkill.id,
        skillName: selectedSkill.name,
        emoji: selectedSkill.emoji || "⭐",
        duration: parseInt(duration) || 30,
        note: note.trim(),
        done: false,
        date: todayStr,
        createdAt: new Date().toISOString(),
      });

      // Update skill's total done minutes
      await updateDoc(doc(db, "skills", selectedSkill.id), {
        done: (selectedSkill.done || 0) + (parseInt(duration) || 30),
      });

      setDuration("30");
      setNote("");
      setModalVisible(false);
    } catch (e) {
      console.log("Error adding session:", e);
    }
    setSaving(false);
  };

  const toggleDone = async (task) => {
    try {
      await updateDoc(doc(db, "sessions", task.id), {
        done: !task.done,
      });
    } catch (e) {
      console.log("Error toggling:", e);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#080808", alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color="#a855f7" size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#080808" }}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Today</Text>
        </View>

        {/* Week calendar */}
        <View style={styles.weekRow}>
          {weekDays.map((d, i) => (
            <View key={i} style={styles.dayCol}>
              <Text style={styles.dayLabel}>{d}</Text>
              <View style={[styles.dateBubble, i === todayIndex && styles.dateBubbleActive]}>
                <Text style={[styles.dateNum, i === todayIndex && { color: "#fff" }]}>
                  {weekDates[i]}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Today's Plan */}
        <Text style={styles.sectionTitle}>Today's Plan</Text>

        {tasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyText}>No sessions yet today</Text>
            <Text style={styles.emptySubText}>Tap below to add a quick session</Text>
          </View>
        ) : (
          tasks.map(item => (
            <TouchableOpacity key={item.id} onPress={() => toggleDone(item)}>
              <LinearGradient colors={["#1c1c1c", "#111"]} style={styles.taskCard}>
                <Text style={styles.taskEmoji}>{item.emoji}</Text>
                <View style={styles.taskInfo}>
                  <Text style={styles.taskSkill}>{item.skillName}</Text>
                  <Text style={styles.taskDesc}>
                    {item.duration} min{item.note ? ` • ${item.note}` : ""}
                  </Text>
                </View>
                <View style={[styles.checkbox, item.done && styles.checkboxDone]}>
                  {item.done && <Text style={{ color: "#fff", fontSize: 12 }}>✓</Text>}
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Quick Session Button */}
      <View style={styles.bottomBtn}>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <LinearGradient
            colors={["#a855f7", "#6366f1"]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.addSessionBtn}
          >
            <Text style={styles.addSessionText}>+ Add Quick Session</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Quick Session</Text>

            {/* Skill picker */}
            <Text style={styles.label}>Select Skill</Text>
            {skills.length === 0 ? (
              <Text style={{ color: "#666", marginBottom: 16 }}>
                No skills yet — add one in the Skills tab first!
              </Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                {skills.map(skill => (
                  <TouchableOpacity
                    key={skill.id}
                    style={[
                      styles.skillChip,
                      selectedSkill?.id === skill.id && styles.skillChipActive,
                    ]}
                    onPress={() => setSelectedSkill(skill)}
                  >
                    <Text style={styles.skillChipText}>
                      {skill.emoji} {skill.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {/* Duration */}
            <Text style={styles.label}>Duration (minutes)</Text>
            <View style={styles.durationRow}>
              {["15", "30", "45", "60"].map(d => (
                <TouchableOpacity
                  key={d}
                  style={[styles.durChip, duration === d && styles.durChipActive]}
                  onPress={() => setDuration(d)}
                >
                  <Text style={[styles.durChipText, duration === d && { color: "#fff" }]}>
                    {d}m
                  </Text>
                </TouchableOpacity>
              ))}
              <TextInput
                style={styles.durInput}
                placeholder="Other"
                placeholderTextColor="#444"
                keyboardType="number-pad"
                value={["15","30","45","60"].includes(duration) ? "" : duration}
                onChangeText={setDuration}
              />
            </View>

            {/* Note */}
            <Text style={styles.label}>Note (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="What did you work on?"
              placeholderTextColor="#444"
              value={note}
              onChangeText={setNote}
            />

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ color: "#666" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleAddSession} disabled={saving || !selectedSkill}>
                <LinearGradient
                  colors={["#a855f7", "#6366f1"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.saveBtn}
                >
                  {saving
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={{ color: "#fff", fontWeight: "bold" }}>Log Session</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 55 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  title: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  weekRow: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "#111", borderRadius: 14, padding: 14, marginBottom: 24 },
  dayCol: { alignItems: "center", gap: 8 },
  dayLabel: { color: "#555", fontSize: 11 },
  dateBubble: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  dateBubbleActive: { backgroundColor: "#a855f7" },
  dateNum: { color: "#aaa", fontSize: 13, fontWeight: "bold" },
  sectionTitle: { color: "#fff", fontSize: 18, fontWeight: "bold", marginBottom: 14 },
  taskCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 10, gap: 12 },
  taskEmoji: { fontSize: 26 },
  taskInfo: { flex: 1 },
  taskSkill: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  taskDesc: { color: "#666", fontSize: 12, marginTop: 2 },
  checkbox: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: "#333", alignItems: "center", justifyContent: "center" },
  checkboxDone: { backgroundColor: "#a855f7", borderColor: "#a855f7" },
  emptyState: { alignItems: "center", paddingVertical: 40 },
  emptyEmoji: { fontSize: 50, marginBottom: 16 },
  emptyText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  emptySubText: { color: "#555", fontSize: 13, marginTop: 8 },
  bottomBtn: { position: "absolute", bottom: 20, left: 20, right: 20 },
  addSessionBtn: { borderRadius: 14, padding: 16, alignItems: "center" },
  addSessionText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: "#000000aa", justifyContent: "flex-end" },
  modalBox: { backgroundColor: "#111", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { color: "#fff", fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  label: { color: "#777", fontSize: 12, marginBottom: 8 },
  input: { backgroundColor: "#1a1a1a", borderRadius: 12, padding: 14, color: "#fff", fontSize: 14, marginBottom: 16, borderWidth: 1, borderColor: "#2a2a2a" },
  skillChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: "#1a1a1a", marginRight: 8, borderWidth: 1, borderColor: "#333" },
  skillChipActive: { backgroundColor: "#a855f7", borderColor: "#a855f7" },
  skillChipText: { color: "#ccc", fontSize: 13 },
  durationRow: { flexDirection: "row", gap: 8, marginBottom: 16, alignItems: "center" },
  durChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: "#1a1a1a", borderWidth: 1, borderColor: "#333" },
  durChipActive: { backgroundColor: "#a855f7", borderColor: "#a855f7" },
  durChipText: { color: "#666", fontSize: 13 },
  durInput: { flex: 1, backgroundColor: "#1a1a1a", borderRadius: 12, padding: 8, color: "#fff", fontSize: 13, borderWidth: 1, borderColor: "#333", textAlign: "center" },
  modalButtons: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  cancelBtn: { padding: 14 },
  saveBtn: { borderRadius: 12, paddingHorizontal: 24, paddingVertical: 14 },
});