import React, { useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useApp } from "../context/AppContext";
import { colors } from "../components/theme";
import { toast } from "../components/Feedback";
import { AuthButton, AuthInput, AuthLayout, PasswordToggle } from "../components/AuthLayout";

export default function SignInScreen({ navigation }) {
  const { actions } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  const handleLogin = async () => {
    const e = {};
    if (!email.trim()) e.email = "E-posta adresinizi girin";
    if (!password) e.password = "Şifrenizi girin";
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await actions.signIn(email.trim(), password);
      // Oturum açılınca App.js uygulama ekranlarına geçer.
    } catch (err) {
      toast.error("Giriş yapılamadı", err.message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Tekrar hoş geldiniz"
      subtitle="Randevularınız ve siparişleriniz sizi bekliyor."
      footer={
        <>
          <Text style={styles.footerText}>Hesabınız yok mu? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("SignUp")} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.link}>Kayıt olun</Text>
          </TouchableOpacity>
        </>
      }
    >
      <AuthInput
        label="E-posta"
        icon="mail-outline"
        placeholder="ornek@eposta.com"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
        }}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <AuthInput
        ref={passwordRef}
        label="Şifre"
        icon="lock-closed-outline"
        placeholder="Şifreniz"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
        }}
        error={errors.password}
        secureTextEntry={!showPassword}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={handleLogin}
        right={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((s) => !s)} />}
      />

      <TouchableOpacity
        style={styles.forgot}
        onPress={() => navigation.navigate("ForgotPassword", { email })}
        accessibilityRole="button"
        hitSlop={8}
      >
        <Text style={styles.link}>Şifremi unuttum</Text>
      </TouchableOpacity>

      <AuthButton title="Giriş yap" onPress={handleLogin} loading={loading} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  forgot: { alignSelf: "flex-end", marginTop: -4, marginBottom: 22 },
  link: { color: colors.primary, fontSize: 14.5, fontWeight: "700" },
  footerText: { color: colors.muted, fontSize: 14.5 },
});
