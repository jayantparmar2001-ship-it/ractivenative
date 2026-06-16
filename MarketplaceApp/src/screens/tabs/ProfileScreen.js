import React from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert, Platform
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';

function Avatar({ name, color, size = 72 }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color || COLORS.primary, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: size * 0.36, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

const MENU_ITEMS = [
  { icon: '📍', label: 'Saved Addresses', action: 'addresses' },
  { icon: '💳', label: 'Payment Methods', action: 'payments' },
  { icon: '🔔', label: 'Notifications', action: 'notifications' },
  { icon: '🛡️', label: 'Safety & Trust', action: 'safety' },
  { icon: '❓', label: 'Help & Support', action: 'help' },
  { icon: '⭐', label: 'Rate the App', action: 'rate' },
];

export default function ProfileScreen({ navigation }) {
  const { currentUser, logout, getUpcomingBookings, getPastBookings } = useApp();

  const upcoming = getUpcomingBookings();
  const past = getPastBookings();
  const completed = past.filter(b => b.status === 'completed');

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        logout();
      }
    } else {
      Alert.alert('Sign Out', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile hero */}
        <View style={styles.hero}>
          <Avatar name={currentUser?.name} color={currentUser?.avatarColor} size={72} />
          <View style={{ flex: 1, marginLeft: SPACING.md }}>
            <Text style={styles.userName}>{currentUser?.name}</Text>
            <Text style={styles.userPhone}>📱 +91 {currentUser?.phone}</Text>
            <View style={styles.memberBadge}>
              <Text style={styles.memberText}>⭐ GharSeva Member</Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Upcoming', value: upcoming.length, color: COLORS.primary },
            { label: 'Completed', value: completed.length, color: COLORS.accent },
            { label: 'Total', value: upcoming.length + past.length, color: COLORS.textSecondary },
          ].map(s => (
            <View key={s.label} style={styles.statBox}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saved Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressIcon}>🏠</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.addressType}>Home</Text>
              <Text style={styles.addressVal}>{currentUser?.address || 'No address saved'}</Text>
            </View>
            <TouchableOpacity>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.menuCard}>
            {MENU_ITEMS.map((item, i) => (
              <TouchableOpacity
                key={item.action}
                style={[styles.menuItem, i < MENU_ITEMS.length - 1 && styles.menuItemBorder]}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Admin Tools */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Admin</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('AdminDashboard')}
            >
              <Text style={styles.menuIcon}>⚙️</Text>
              <Text style={styles.menuLabel}>Admin Dashboard</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign out */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.signOutBtn} onPress={handleLogout}>
            <Text style={styles.signOutIcon}>🚪</Text>
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>GharSeva v1.0.0</Text>
        <View style={{ height: SPACING.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  hero: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bg, padding: SPACING.lg,
    borderBottomWidth: 1, borderColor: COLORS.border,
  },
  userName: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  userPhone: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  memberBadge: {
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 6,
  },
  memberText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  statsRow: {
    flexDirection: 'row', backgroundColor: COLORS.bg,
    paddingVertical: SPACING.md, borderBottomWidth: 1, borderColor: COLORS.border,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '900' },
  statLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginTop: 2 },
  section: { padding: SPACING.md, paddingBottom: 0 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  addressCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.bg, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  addressIcon: { fontSize: 24 },
  addressType: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' },
  addressVal: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
  editText: { fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  menuCard: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', ...SHADOW.sm,
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: 14 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuIcon: { fontSize: 20 },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  menuArrow: { fontSize: 20, color: COLORS.textMuted },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#FFF0F0', borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.danger + '30', marginTop: SPACING.sm,
  },
  signOutIcon: { fontSize: 20 },
  signOutText: { fontSize: 15, fontWeight: '700', color: COLORS.danger },
  version: { textAlign: 'center', fontSize: 12, color: COLORS.textMuted, marginTop: SPACING.lg },
});
