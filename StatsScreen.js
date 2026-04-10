import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const tabs = ["Week", "Month", "Year"];
const chartDots = [30, 50, 45, 80, 60, 70, 90];
const chartDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function StatsScreen() {
  const [activeTab, setActiveTab] = useState("Week");

  const maxVal = Math.max(...chartDots);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Stats</Text>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {tabs.map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, activeTab === t && styles.tabActive]}
            onPress={() => setActiveTab(t)}
          >
            <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Big stats */}
      <LinearGradient colors={["#1c1c1c", "#111"]} style={styles.statsBox}>
        <Text style={styles.boxTitle}>This Week</Text>
        <View style={styles.statsRow}>
          {[["Focus Time", "8h 24m"], ["Sessions", "18"], ["Streaks", "7"]].map(([label, val]) => (
            <View key={label} style={styles.statItem}>
              <Text style={styles.statVal}>{val}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Mini chart */}
        <View style={styles.chart}>
          {chartDots.map((v, i) => (
            <View key={i} style={styles.chartCol}>
              <View style={[styles.chartBar, { height: (v / maxVal) * 80 }]}>
                {i === 3 && <View style={styles.chartDot} />}
              </View>
              <Text style={styles.chartLabel}>{chartDays[i].slice(0, 3)}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Consistency */}
      <LinearGradient colors={["#1c1c1c", "#111"]} style={styles.statsBox}>
        <View style={styles.consistencyRow}>
          <Text style={styles.boxTitle}>Consistency</Text>
          <Text style={styles.percentText}>84%</Text>
        </View>
        <View style={styles.dotRow}>
          {["M","T","W","T","F","S","S"].map((d, i) => (
            <View key={i} style={[styles.consDot, i < 5 && styles.consDotDone, i === 5 && styles.consDotSkip]}>
              <Text style={{ fontSize: 9, color: i < 5 ? "#fff" : "#666" }}>{i < 5 ? "✓" : d}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Top Skills */}
      <LinearGradient colors={["#1c1c1c", "#111"]} style={[styles.statsBox, { marginBottom: 30 }]}>
        <Text style={styles.boxTitle}>Top Skills</Text>
        {[["🐍 Python", 45, 90], ["🏋️ Fitness", 35, 70], ["🇪🇸 Spanish", 15, 30]].map(([name, mins, pct]) => (
          <View key={name} style={styles.topSkillRow}>
            <Text style={styles.topSkillName}>{name}</Text>
            <View style={styles.topSkillBar}>
              <LinearGradient colors={["#a855f7", "#6366f1"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={[styles.topSkillFill, { width: `${pct}%` }]} />
            </View>
            <Text style={styles.topSkillMins}>{mins}m</Text>
          </View>
        ))}
      </LinearGradient>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#080808", paddingHorizontal: 20, paddingTop: 55 },
  title: { color: "#fff", fontSize: 26, fontWeight: "bold", marginBottom: 16 },
  tabRow: { flexDirection: "row", backgroundColor: "#111", borderRadius: 12, padding: 4, marginBottom: 20, alignSelf: "flex-start" },
  tab: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10 },
  tabActive: { backgroundColor: "#a855f7" },
  tabText: { color: "#666", fontSize: 13 },
  tabTextActive: { color: "#fff", fontWeight: "bold" },
  statsBox: { borderRadius: 16, padding: 16, marginBottom: 14 },
  boxTitle: { color: "#aaa", fontSize: 13, marginBottom: 14 },
  statsRow: { flexDirection: "row", justifyContent: "space-around", marginBottom: 20 },
  statItem: { alignItems: "center" },
  statVal: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  statLabel: { color: "#555", fontSize: 11, marginTop: 4 },
  chart: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", height: 100 },
  chartCol: { alignItems: "center", flex: 1 },
  chartBar: { width: 2, backgroundColor: "#a855f740", borderRadius: 1, justifyContent: "flex-start" },
  chartDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#a855f7", alignSelf: "center", marginTop: -4 },
  chartLabel: { color: "#444", fontSize: 9, marginTop: 4 },
  consistencyRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  percentText: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  dotRow: { flexDirection: "row", justifyContent: "space-between" },
  consDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#222", alignItems: "center", justifyContent: "center" },
  consDotDone: { backgroundColor: "#a855f7" },
  consDotSkip: { backgroundColor: "#1a1a1a" },
  topSkillRow: { flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 10 },
  topSkillName: { color: "#ccc", fontSize: 13, width: 90 },
  topSkillBar: { flex: 1, height: 4, backgroundColor: "#222", borderRadius: 2 },
  topSkillFill: { height: 4, borderRadius: 2 },
  topSkillMins: { color: "#666", fontSize: 12, width: 35, textAlign: "right" },
});