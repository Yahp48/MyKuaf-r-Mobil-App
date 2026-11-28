import React, { useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";
import { colors } from "../components/theme";
import { toast } from "../components/Feedback";
import {
  AuthButton,
  AuthCheck,
  AuthInput,
  AuthLayout,
  PasswordStrength,
  PasswordToggle,
} from "../components/AuthLayout";

const PASSWORD_RULE = /^(?=.*[A-Za-zÇĞİÖŞÜçğıöşü])(?=.*\d).{8,128}$/;

export default function SignUpScreen({ navigation }) {
  const { actions } = useApp();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", referralCode: "" });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showReferral, setShowReferral] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const passwordRef = useRef(null);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Adınızı ve soyadınızı girin";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Geçerli bir e-posta adresi girin";
    if (form.phone && !/^(\+90|0)?5\d{9}$/.test(form.phone.replace(/[\s()-]/g, ""))) {
      e.phone = "Geçerli bir cep telefonu girin (5XX XXX XX XX)";
    }
    if (!PASSWORD_RULE.test(form.password)) e.password = "En az 8 karakter; en az bir harf ve bir rakam";
    if (!acceptTerms) e.terms = "Devam etmek için kullanım koşullarını ve KVKK metnini onaylayın";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignUp = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await actions.signUp({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        ...(form.phone ? { phone: form.phone } : {}),
        acceptTerms: true,
        marketingOptIn,
        ...(form.referralCode.trim() ? { referralCode: form.referralCode.trim().toUpperCase() } : {}),
      });
    } catch (e) {
      toast.error("Kayıt yapılamadı", e.message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      compact
      onBack={() => navigation.goBack()}
      title="Hesap oluşturun"
      subtitle="Bir dakikada kaydolun, randevunuzu hemen alın."
      footer={
        <>
          <Text style={styles.footerText}>Zaten hesabınız var mı? </Text>
          <TouchableOpacity onPress={() => navigation.goBack()} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.link}>Giriş yapın</Text>
          </TouchableOpacity>
        </>
      }
    >
      <AuthInput
        label="Ad soyad"
        icon="person-outline"
        placeholder="Adınız ve soyadınız"
        value={form.name}
        onChangeText={set("name")}
        error={errors.name}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <AuthInput
        ref={emailRef}
        label="E-posta"
        icon="mail-outline"
        placeholder="ornek@eposta.com"
        value={form.email}
        onChangeText={set("email")}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => phoneRef.current?.focus()}
      />
      <AuthInput
        ref={phoneRef}
        label="Cep telefonu (isteğe bağlı)"
        icon="call-outline"
        placeholder="5XX XXX XX XX"
        value={form.phone}
        onChangeText={set("phone")}
        error={errors.phone}
        hint="Salon, randevunuzla ilgili size bu numaradan ulaşır."
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <AuthInput
        ref={passwordRef}
        label="Şifre"
        icon="lock-closed-outline"
        placeholder="En az 8 karakter"
        value={form.password}
        onChangeText={set("password")}
        error={errors.password}
        hint={form.password ? undefined : "En az 8 karakter; en az bir harf ve bir rakam."}
        secureTextEntry={!showPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        right={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((s) => !s)} />}
      />
      <PasswordStrength value={form.password} />

      {showReferral ? (
        <AuthInput
          label="Davet kodu"
          icon="gift-outline"
          placeholder="ÖR. AB12CD"
          value={form.referralCode}
          onChangeText={(v) =>
            set("referralCode")(
              v
                .replace(/[^A-Za-z0-9]/g, "")
                .slice(0, 6)
                .toUpperCase(),
            )
          }
          autoCapitalize="characters"
          autoFocus
          hint="Arkadaşınızın kodu; ilk randevunuzdan sonra ikiniz de puan kazanırsınız."
        />
      ) : (
        <TouchableOpacity
          style={styles.referral}
          onPress={() => setShowReferral(true)}
          accessibilityRole="button"
          hitSlop={6}
        >
          <Ionicons name="gift-outline" size={18} color={colors.primary} />
          <Text style={styles.link}>Davet kodunuz var mı?</Text>
        </TouchableOpacity>
      )}

      <View style={styles.consents}>
        <AuthCheck
          checked={acceptTerms}
          onChange={(v) => {
            setAcceptTerms(v);
            if (v && errors.terms) setErrors((e) => ({ ...e, terms: undefined }));
          }}
        >
          <Text style={styles.consent}>
            <Text style={styles.consentLink} onPress={() => navigation.navigate("Privacy")}>
              Kullanım koşullarını ve KVKK aydınlatma metnini
            </Text>{" "}
            okudum, kabul ediyorum.
          </Text>
        </AuthCheck>
        {errors.terms ? <Text style={styles.error}>{errors.terms}</Text> : null}
        <AuthCheck checked={marketingOptIn} onChange={setMarketingOptIn}>
          <Text style={styles.consent}>Kampanya ve fırsatlardan e-posta/SMS ile haberdar olmak istiyorum.</Text>
          <Text style={styles.optional}>İsteğe bağlı · istediğiniz zaman kapatabilirsiniz</Text>
        </AuthCheck>
      </View>

      <AuthButton title="Hesap oluştur" onPress={handleSignUp} loading={loading} style={{ marginTop: 18 }} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  link: { color: colors.primary, fontSize: 14.5, fontWeight: "700" },
  footerText: { color: colors.muted, fontSize: 14.5 },
  referral: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", marginBottom: 6 },
  consents: { marginTop: 10, gap: 2 },
  consent: { fontSize: 13.5, color: colors.text, lineHeight: 19 },
  consentLink: { color: colors.primary, fontWeight: "600" },
  optional: { fontSize: 12, color: colors.muted, marginTop: 2 },
  error: { color: colors.danger, fontSize: 12.5, marginLeft: 34, marginTop: -2, marginBottom: 4 },
});
