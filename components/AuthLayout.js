import React, { forwardRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "./theme";

/**
 * Giriş ve kayıt ekranlarının ortak düzeni: üstte marka renginde karşılama alanı, altta yuvarlak köşeli
 * beyaz form kartı. `compact` kayıt ekranında karşılama alanını küçültür.
 */

const CATEGORIES = ["Kuaför", "Tırnak", "Cilt bakımı", "Kaş & kirpik"];

export function AuthLayout({ compact = false, onBack, title, subtitle, children, footer }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: insets.top + (compact ? 12 : 36) }, compact && styles.heroCompact]}
          >
            {/* Yumuşak dekor halkaları */}
            <View style={[styles.ring, styles.ringA]} />
            <View style={[styles.ring, styles.ringB]} />

            {onBack ? (
              <TouchableOpacity
                onPress={onBack}
                style={[styles.back, { top: insets.top + 8 }]}
                accessibilityRole="button"
                accessibilityLabel="Geri"
                hitSlop={12}
              >
                <Ionicons name="chevron-back" size={26} color="#fff" />
              </TouchableOpacity>
            ) : null}

            {compact ? (
              <View style={styles.brandRow}>
                <View style={[styles.logo, styles.logoSmall]}>
                  <Image source={require("../assets/splash-icon.png")} style={styles.logoImgSmall} />
                </View>
                <Text style={styles.wordmarkSmall}>BiBakım</Text>
              </View>
            ) : (
              <View style={styles.brand}>
                <View style={styles.logo}>
                  <Image source={require("../assets/splash-icon.png")} style={styles.logoImg} />
                </View>
                <Text style={styles.wordmark} accessibilityRole="header">
                  BiBakım
                </Text>
                <Text style={styles.tagline}>Güzellik randevun bir dokunuş uzağında</Text>
                <View style={styles.chips}>
                  {CATEGORIES.map((c) => (
                    <View key={c} style={styles.chip}>
                      <Text style={styles.chipText}>{c}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </LinearGradient>

          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            <View style={{ marginTop: 22 }}>{children}</View>
            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/** Etiketli giriş alanı: odaklanınca marka rengiyle çerçevelenir. */
export const AuthInput = forwardRef(function AuthInput({ label, icon, error, right, hint, style, ...inputProps }, ref) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputBox, focused && styles.inputFocused, !!error && styles.inputError]}>
        {icon ? (
          <Ionicons name={icon} size={19} color={focused ? colors.primary : colors.faint} style={{ marginRight: 10 }} />
        ) : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.faint}
          style={styles.input}
          accessibilityLabel={label}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...inputProps}
        />
        {right}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
});

/** Şifre göster/gizle düğmesi (AuthInput'un sağına). */
export function PasswordToggle({ visible, onToggle }) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={visible ? "Şifreyi gizle" : "Şifreyi göster"}
    >
      <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
    </TouchableOpacity>
  );
}

export function AuthButton({ title, onPress, loading, variant = "primary", style }) {
  const ghost = variant === "ghost";
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ busy: !!loading }}
      style={[styles.button, ghost && styles.buttonGhost, style]}
    >
      {loading ? (
        <ActivityIndicator color={ghost ? colors.primary : "#fff"} />
      ) : (
        <Text style={[styles.buttonText, ghost && { color: colors.primary }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

/** Onay kutusu (yuvarlak köşeli, marka renginde). */
export function AuthCheck({ checked, onChange, children }) {
  return (
    <TouchableOpacity
      style={styles.check}
      onPress={() => onChange(!checked)}
      activeOpacity={0.7}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
    >
      <View style={[styles.box, checked && styles.boxOn]}>
        {checked ? <Ionicons name="checkmark" size={15} color="#fff" /> : null}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </TouchableOpacity>
  );
}

/** Şifre gücü: uzunluk, harf + rakam, çeşitlilik. */
export function PasswordStrength({ value }) {
  if (!value) return null;
  const hasLetter = /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(value);
  const hasDigit = /\d/.test(value);
  let score = 0;
  if (value.length >= 8) score++;
  if (hasLetter && hasDigit) score++;
  if (value.length >= 12 || (/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/.test(value) && /[A-ZÇĞİÖŞÜ]/.test(value))) score++;
  const label = ["Çok zayıf", "Zayıf", "İyi", "Güçlü"][score];
  const tone = [colors.danger, colors.warning, colors.success, colors.success][score];
  return (
    <View style={styles.strength} accessibilityLabel={`Şifre gücü: ${label}`}>
      <View style={styles.bars}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.bar, i < score && { backgroundColor: tone }]} />
        ))}
      </View>
      <Text style={[styles.strengthText, { color: tone }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primaryDark },
  hero: { paddingHorizontal: 24, paddingBottom: 56, overflow: "hidden" },
  heroCompact: { paddingBottom: 48 },
  ring: { position: "absolute", borderRadius: 999, borderWidth: 28, borderColor: "rgba(255,255,255,0.07)" },
  ringA: { width: 260, height: 260, top: -90, right: -80 },
  ringB: { width: 180, height: 180, bottom: -70, left: -60 },
  back: { position: "absolute", left: 14, zIndex: 2, padding: 4 },
  brand: { alignItems: "center" },
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingTop: 6 },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  logoImg: { width: 64, height: 64 },
  logoSmall: { width: 40, height: 40, borderRadius: 13 },
  logoImgSmall: { width: 34, height: 34 },
  wordmark: { color: "#fff", fontSize: 32, fontWeight: "800", letterSpacing: -0.5, marginTop: 16 },
  wordmarkSmall: { color: "#fff", fontSize: 22, fontWeight: "800", letterSpacing: -0.3 },
  tagline: { color: "rgba(255,255,255,0.88)", fontSize: 15, marginTop: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 18 },
  chip: {
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: { color: "#fff", fontSize: 12.5, fontWeight: "600" },
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -28,
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  title: { fontSize: 25, fontWeight: "800", color: colors.text, letterSpacing: -0.3 },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: 6, lineHeight: 21 },
  footer: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 22, flexWrap: "wrap" },
  field: { marginBottom: 16 },
  label: { fontSize: 13.5, fontWeight: "600", color: colors.text, marginBottom: 7 },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.surface,
    paddingHorizontal: 14,
    height: 52,
  },
  inputFocused: { backgroundColor: colors.background, borderColor: colors.primary },
  inputError: { borderColor: colors.danger, backgroundColor: "#FFF6F5" },
  input: { flex: 1, fontSize: 16, color: colors.text, paddingVertical: 0 },
  error: { color: colors.danger, fontSize: 12.5, marginTop: 6 },
  hint: { color: colors.muted, fontSize: 12.5, marginTop: 6 },
  button: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  buttonGhost: { backgroundColor: colors.primarySoft, shadowOpacity: 0, elevation: 0 },
  buttonText: { color: "#fff", fontSize: 16.5, fontWeight: "700" },
  check: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 8 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.faint,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  strength: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: -6, marginBottom: 14 },
  bars: { flexDirection: "row", gap: 5, flex: 1 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  strengthText: { fontSize: 12.5, fontWeight: "600", minWidth: 60, textAlign: "right" },
});
