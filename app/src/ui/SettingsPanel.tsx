import Feather from "@expo/vector-icons/Feather";
import React, { useState } from "react";
import { Platform } from "react-native";
import { AlertsPanel } from "./AlertsPanel";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LOCATIONS } from "../core/locations";
import { useSettings, type ThemeChoice } from "../settings";
import { Txt } from "./kit";
import { applyNow, checkAndFetch, otaEnabled, runningLabel } from "../updates";

const CHOICES: { id: ThemeChoice; label: string }[] = [
  { id: "auto", label: "Auto" }, { id: "light", label: "Light" }, { id: "dark", label: "Dark" },
];

export function SettingsPanel({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { tokens, themeChoice, setThemeChoice, location, setLocationId } = useSettings();
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [updErr, setUpdErr] = useState("");
  const [upd, setUpd] = useState<"idle" | "checking" | "ready" | "none" | "error">("idle");
  const updText = { idle: "Check for update", checking: "Checking…", ready: "Update ready: tap to restart", none: "Up to date", error: "Couldn't check" }[upd];
  const onUpdate = () => {
    if (upd === "ready") { applyNow(); return; }
    setUpd("checking");
    checkAndFetch().then((r) => setUpd(r ? "ready" : "none"))
      .catch((e: unknown) => { setUpdErr(e instanceof Error ? e.message : String(e)); setUpd("error"); });
  };
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close settings" />
      <View style={[styles.sheet, { backgroundColor: tokens.bg, borderColor: tokens.cardBorder }]}>
        <View style={styles.head}>
          <Txt tone="strong" style={styles.title} accessibilityRole="header">Settings</Txt>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10}>
            <Feather name="x" size={22} color={tokens.textMuted} />
          </Pressable>
        </View>

        <Txt tone="muted" style={styles.section}>Appearance</Txt>
        <View style={[styles.seg, { backgroundColor: tokens.selectBg, borderColor: tokens.cardBorder }]}
          accessibilityRole="radiogroup">
          {CHOICES.map((c) => {
            const on = themeChoice === c.id;
            return (
              <Pressable key={c.id} onPress={() => setThemeChoice(c.id)} accessibilityRole="radio"
                accessibilityState={{ selected: on }} style={[styles.segBtn, on && { backgroundColor: tokens.selectBgHi }]}>
                <Txt tone={on ? "strong" : "muted"} style={[styles.segText, on && styles.bold]}>{c.label}</Txt>
              </Pressable>
            );
          })}
        </View>

        {Platform.OS !== "web" && (
          <>
            <Txt tone="muted" style={styles.section}>Notifications</Txt>
            <Pressable onPress={() => setAlertsOpen(true)} accessibilityRole="button"
              style={[styles.loc, { borderColor: tokens.cardBorder }]}>
              <Txt style={styles.locText}>Alerts and diagnostics</Txt>
              <Feather name="chevron-right" size={18} color={tokens.textMuted} />
            </Pressable>
            <AlertsPanel visible={alertsOpen} onClose={() => setAlertsOpen(false)} />

            <Txt tone="muted" style={styles.section}>App</Txt>
            <Pressable onPress={otaEnabled ? onUpdate : undefined} disabled={!otaEnabled || upd === "checking"}
              accessibilityRole="button" style={[styles.loc, { borderColor: tokens.cardBorder }]}>
              <View style={styles.grow}>
                <Txt style={styles.locText}>{otaEnabled ? updText : "Updates"}</Txt>
                <Txt tone="muted" style={styles.hint}>{runningLabel()}</Txt>
                {upd === "error" && updErr ? <Txt tone="muted" style={styles.hint} numberOfLines={3}>{updErr}</Txt> : null}
              </View>
              {otaEnabled && <Feather name={upd === "ready" ? "refresh-cw" : "download-cloud"} size={18} color={tokens.textMuted} />}
            </Pressable>
          </>
        )}

        <Txt tone="muted" style={styles.section}>Location</Txt>
        <ScrollView style={styles.list}>
          {LOCATIONS.map((l) => {
            const on = l.id === location.id;
            return (
              <Pressable key={l.id} onPress={() => { setLocationId(l.id); onClose(); }} accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                style={[styles.loc, { borderColor: tokens.cardBorder }, !!l.parent && styles.locChild, on && { backgroundColor: tokens.selectBgHi }]}>
                <Txt tone={on ? "strong" : "text"} style={[styles.locText, on && styles.bold]}>{l.parent ? "↳ " : ""}{l.name}</Txt>
                {!!l.pwsStation && !on && <Txt tone="muted" style={styles.locTag}>My station</Txt>}
                {on && <Feather name="check" size={18} color={tokens.green} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  sheet: {
    maxHeight: "80%", width: "100%", maxWidth: 520, alignSelf: "center",
    borderTopLeftRadius: 20, borderTopRightRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 10,
  },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 18, fontWeight: "600" },
  section: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.6, marginTop: 6 },
  seg: { flexDirection: "row", borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  segBtn: { flex: 1, paddingVertical: 10, alignItems: "center" },
  segText: { fontSize: 14 },
  bold: { fontWeight: "600" },
  list: { flexGrow: 0 },
  loc: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth,
  },
  locText: { fontSize: 15 },
  locChild: { paddingLeft: 28 },
  locTag: { fontSize: 12 },
  grow: { flex: 1 },
  hint: { fontSize: 12, marginTop: 2 },
});
