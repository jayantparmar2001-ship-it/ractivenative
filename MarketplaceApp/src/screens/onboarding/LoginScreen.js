import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { API_BASE_URL } from '../../config/env';
import { COLORS, SPACING, RADIUS } from '../../components/theme';

export default function LoginScreen({ navigation }) {
  const { requestBookingOTP, demoLogin, providerLogin } = useApp();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProvider, setIsProvider] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (isProvider) {
      if (!email || !password) return;
      setLoading(true);
      const result = await providerLogin(email, password);
      setLoading(false);
      if (!result.success) {
        alert(result.error || "Failed to log in as provider");
      }
      return;
    }

    if (!email || !email.includes('@') || !name.trim()) return;
    setLoading(true);

    const proceedWithLogin = async (lat = null, lng = null) => {
      const result = await requestBookingOTP(email);
      setLoading(false);
      
      if (result.success) {
        navigation.navigate('OTPVerification', { email, lat, lng, name: name.trim() });
      } else {
        alert("Failed to send OTP: " + (result.error || "Unknown error") + " | " + API_BASE_URL);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("Latitude:", position.coords.latitude);
          console.log("Longitude:", position.coords.longitude);
          proceedWithLogin(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.log("Geolocation error:", error.message);
          proceedWithLogin(22.7196, 75.8577);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    } else {
      proceedWithLogin(22.7196, 75.8577);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={styles.logoBox}>
              <Text style={styles.logoEmoji}>🏠</Text>
            </View>
            <Text style={styles.appName}>GharSeva</Text>
            <Text style={styles.tagline}>Home services in 10 minutes</Text>
          </View>

          {/* Trust badges */}
          <View style={styles.badges}>
            {[['✅', 'Verified Pros'], ['🛡️', 'Safe & Insured'], ['⭐', '4.9 Rating']].map(([icon, label]) => (
              <View key={label} style={styles.badge}>
                <Text style={styles.badgeIcon}>{icon}</Text>
                <Text style={styles.badgeText}>{label}</Text>
              </View>
            ))}
          </View>

          {/* Input section */}
          <View style={styles.inputSection}>

            <TouchableOpacity 
              style={{flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md}}
              onPress={() => setIsProvider(!isProvider)}
            >
              <View style={{
                width: 20, height: 20, borderRadius: 4, borderWidth: 1, borderColor: COLORS.primary,
                marginRight: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: isProvider ? COLORS.primary : 'transparent'
              }}>
                {isProvider && <Text style={{color: 'white', fontSize: 12}}>✓</Text>}
              </View>
              <Text style={{color: COLORS.textPrimary, fontSize: 14}}>Business</Text>
            </TouchableOpacity>

            {!isProvider && (
              <View style={styles.phoneRow}>
                <TextInput
                  style={styles.phoneInput}
                  placeholder="Your Name"
                  placeholderTextColor={COLORS.textMuted}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            )}

            <View style={styles.phoneRow}>
              <TextInput
                style={styles.phoneInput}
                placeholder="you@example.com"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {isProvider && (
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Password"
                  placeholderTextColor={COLORS.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  style={styles.eyeIconContainer}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              style={[styles.btn, (isProvider ? (!email || !password) : (!email || !email.includes('@') || !name.trim())) && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={(isProvider ? (!email || !password) : (!email || !email.includes('@') || !name.trim())) || loading}
            >
              <Text style={styles.btnText}>{loading ? (isProvider ? 'Logging in…' : 'Verifying…') : 'Continue →'}</Text>
            </TouchableOpacity>

            {!isProvider && <Text style={styles.otpNote}>We'll use this to send booking confirmations</Text>}
          </View>



          <Text style={styles.terms}>
            By continuing, you agree to our{' '}
            <Text style={styles.termsLink}>Terms of Service</Text> &{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flexGrow: 1, padding: SPACING.lg, paddingTop: SPACING.xl },
  logoSection: { alignItems: 'center', marginBottom: SPACING.xl },
  logoBox: {
    width: 80, height: 80, borderRadius: 22,
    backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.md,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15, shadowRadius: 16, elevation: 6,
  },
  logoEmoji: { fontSize: 40 },
  appName: { fontSize: 30, fontWeight: '900', color: COLORS.textPrimary, letterSpacing: 0.5 },
  tagline: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  badges: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: SPACING.xl },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: COLORS.border,
  },
  badgeIcon: { fontSize: 13 },
  badgeText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  inputSection: {
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.xl,
    padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.primary + '30',
    marginBottom: SPACING.md,
  },
  inputLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  phoneRow: { flexDirection: 'row', marginBottom: SPACING.md, gap: 10 },
  phoneInput: {
    flex: 1, backgroundColor: COLORS.bg, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: 14,
    fontSize: 18, fontWeight: '600', color: COLORS.textPrimary,
    borderWidth: 1, borderColor: COLORS.primary + '20', letterSpacing: 1,
  },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    padding: SPACING.md + 2, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  btnDisabled: { backgroundColor: COLORS.border, shadowOpacity: 0 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  otpNote: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.sm },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bg, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.primary + '20',
    marginBottom: SPACING.md,
  },
  passwordInput: {
    flex: 1, paddingHorizontal: SPACING.md, paddingVertical: 14,
    fontSize: 18, fontWeight: '600', color: COLORS.textPrimary,
    letterSpacing: 1,
  },
  eyeIconContainer: {
    padding: SPACING.md,
  },
  eyeIcon: {
    fontSize: 16,
  },

  terms: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', lineHeight: 18 },
  termsLink: { color: COLORS.primary, fontWeight: '600' },
});
