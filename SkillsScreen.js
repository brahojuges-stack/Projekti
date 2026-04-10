import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, TextInput, ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { collection, addDoc, onSnapshot, deleteDoc, doc, query, where } from "firebase/firestore";
import { db, auth } from "../config/firebase";

const filters = ["All", "Programming", "Language", "Health", "Creative", "Music"];

const EMOJIS = {
  Programming: "🐍", Language: "🌍", Health: "🏋️",
  Creative: "🎨", Music: "🎸", Other: "⭐"
};

export default function SkillsScreen() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("All");
  const [modalVisible, setModalVisible] = useState(false);
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState("Programming");
  const [skillGoal, setSkillGoal] = useState("");
  const [saving, setSaving] = useState(false);

  // Load skills from Firebase in real time
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const q = query(collection(db, "skills"), where("uid", "==", uid));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setSkills(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const handleAddSkill = async () => {
    if (!skillName.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "skills"), {
        uid: auth.currentUser.uid,
        name: skillName.trim(),
        category: skillCategory,
        goal: parseInt(skillGoal) || 30,
        done: 0,
        streak: 0,
        emoji: EMOJIS[skillCategory] || "⭐",
        createdAt: new Date().toISOString(),
      });
      setSkillName("");
      setSkillGoal("");
      setSkillCategory("Programming");
      setModalVisible(false);
    } catch (e) {
      console.log("Error adding skill:", e);
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "skills", id));
    } catch (e) {
      console.log("Error deleting:", e);
    }
  };

  const filtered = active === "All" ? skills : skills.filter(s => s.category === active);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#080808", alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color="#a855f7" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Skills</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Text style={{ color: "#a855f7", fontSize: 22 }}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Filter chips */}
      <View style={styles.filterRow}>
        <FlatList
          horizontal
          data={filters}
          keyExtractor={f => f}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, active === item && styles.chipActive]}
              onPress={() => setActive(item)}
            >
              <Text style={[styles.chipText, active === item && styles.chipTextActive]}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Skills list */}
      {filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🎯</Text>
          <Text style={styles.emptyText}>No skills yet!</Text>
          <Text style={styles.emptySubText}>Tap + to add your first skill</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={i => i.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <LinearGradient colors={["#1c1c1c", "#111"]} style={styles.card}>
              <View style={styles.cardLeft}>
                <Text style={styles.emoji}>{item.emoji}</Text>
                <View>
                  <Text style={styles.skillName}>{item.name}</Text>
                  <Text style={styles.skillCat}>{item.category}</Text>
                </View>
              </View>
              <View style={styles.cardRight}>
                <Text style={styles.streakText}>{item.streak} 🔥</Text>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Text style={{ color: "#555", fontSize: 18, marginTop: 4 }}>🗑️</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.progressBg}>
                <LinearGradient
                  colors={["#a855f7", "#6366f1"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[styles.progressFill, {
                    width: item.goal > 0 ? `${Math.min(Math.round(item.done / item.goal * 100), 100)}%` : "0%"
                  }]}
                />
              </View>
              <Text style={styles.goalText}>{item.done}m / {item.goal}m goal</Text>
            </LinearGradient>
          )}
        />
      )}

      {/* Add Skill Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add New Skill</Text>

            <Text style={styles.label}>Skill Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Python, Guitar..."
              placeholderTextColor="#444"
              value={skillName}
              onChangeText={setSkillName}
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryRow}>
              {Object.keys(EMOJIS).map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, skillCategory === cat && styles.catChipActive]}
                  onPress={() => setSkillCategory(cat)}
                >
                  <Text style={[styles.catChipText, skillCategory === cat && { color: "#fff" }]}>
                    {EMOJIS[cat]} {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Daily Goal (minutes)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 30"
              placeholderTextColor="#444"
              keyboardType="number-pad"
              value={skillGoal}
              onChangeText={setSkillGoal}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ color: "#666" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleAddSkill} disabled={saving}>
                <LinearGradient
                  colors={["#a855f7", "#6366f1"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.saveBtn}
                >
                  {saving
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={{ color: "#fff", fontWeight: "bold" }}>Add Skill</Text>}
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
  container: { flex: 1, backgroundColor: "#080808", paddingHorizontal: 20, paddingTop: 55 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  title: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#1a1a1a", alignItems: "center", justifyContent: "center" },
  filterRow: { marginBottom: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: "#1a1a1a", marginRight: 8 },
  chipActive: { backgroundColor: "#a855f7" },
  chipText: { color: "#666", fontSize: 12 },
  chipTextActive: { color: "#fff", fontWeight: "bold" },
  card: { borderRadius: 16, padding: 14, marginBottom: 12 },
  cardLeft: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  cardRight: { position: "absolute", top: 14, right: 14, alignItems: "center" },
  emoji: { fontSize: 28 },
  skillName: { color: "#fff", fontSize: 15, fontWeight: "bold" },
  skillCat: { color: "#666", fontSize: 12, marginTop: 2 },
  streakText: { color: "#fff", fontSize: 14, fontWeight: "bold" },
  progressBg: { height: 4, backgroundColor: "#222", borderRadius: 2, marginBottom: 6 },
  progressFill: { height: 4, borderRadius: 2 },
  goalText: { color: "#555", fontSize: 11 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyEmoji: { fontSize: 50, marginBottom: 16 },
  emptyText: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  emptySubText: { color: "#555", fontSize: 14, marginTop: 8 },
  modalOverlay: { flex: 1, backgroundColor: "#000000aa", justifyContent: "flex-end" },
  modalBox: { backgroundColor: "#111", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { color: "#fff", fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  label: { color: "#777", fontSize: 12, marginBottom: 6 },
  input: { backgroundColor: "#1a1a1a", borderRadius: 12, padding: 14, color: "#fff", fontSize: 14, marginBottom: 16, borderWidth: 1, borderColor: "#2a2a2a" },
  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  catChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: "#1a1a1a", borderWidth: 1, borderColor: "#333" },
  catChipActive: { backgroundColor: "#a855f7", borderColor: "#a855f7" },
  catChipText: { color: "#666", fontSize: 12 },
  modalButtons: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  cancelBtn: { padding: 14 },
  saveBtn: { borderRadius: 12, paddingHorizontal: 24, paddingVertical: 14 },
});