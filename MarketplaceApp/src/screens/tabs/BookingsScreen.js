import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';

const STATUS_CONFIG = {
  active: { label: '🟢 Active', bg: COLORS.accentLight, color: COLORS.accent },
  upcoming: { label: '📅 Upcoming', bg: '#EEF0FF', color: COLORS.primary },
  completed: { label: '✅ Completed', bg: COLORS.bgSoft, color: COLORS.textMuted },
  cancelled: { label: '❌ Cancelled', bg: '#FFF0F0', color: COLORS.danger },
};

function BookingCard({ booking, onCancel, onTrack }) {
  const sc = STATUS_CONFIG[booking.status] || STATUS_CONFIG.upcoming;
  return (
    <View style={styles.card}>
      {/* Service header */}
      <View style={styles.cardHeader}>
        <View style={[styles.cardIcon, { backgroundColor: booking.categoryColor + '20' }]}>
          <Text style={{ fontSize: 26 }}>{booking.categoryIcon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardService} numberOfLines={1}>{booking.serviceName}</Text>
          <Text style={styles.cardDate}>{booking.date} · {booking.time}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Pro info */}
      <View style={styles.proRow}>
        <View style={[styles.proAvatar, { backgroundColor: booking.pro.color }]}>
          <Text style={styles.proAvatarText}>
            {booking.pro.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.proName}>{booking.pro.name}</Text>
          <Text style={styles.proRating}>⭐ {booking.pro.rating} · Verified Pro</Text>
        </View>
        <Text style={styles.price}>₹{booking.price}</Text>
      </View>

      {/* Start OTP Display */}
      {booking.startOtp && (booking.status === 'active' || booking.status === 'upcoming') && (
        <View style={{ backgroundColor: COLORS.bgSoft, padding: SPACING.sm, borderRadius: RADIUS.md, marginTop: SPACING.sm, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border }}>
          <Text style={{ fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' }}>Provide this OTP to start job:</Text>
          <Text style={{ fontSize: 18, fontWeight: '900', color: COLORS.primary, letterSpacing: 2 }}>{booking.startOtp}</Text>
        </View>
      )}

      {/* Actions */}
      {booking.status === 'active' && (
        <TouchableOpacity
          style={[styles.cancelBtn, { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
          onPress={() => onTrack(booking)}>
          <Text style={[styles.cancelBtnText, { color: '#fff' }]}>Track: Arriving Soon</Text>
        </TouchableOpacity>
      )}
      {(booking.status === 'upcoming' || booking.status === 'active') && (
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => onCancel(booking)}>
          <Text style={styles.cancelBtnText}>Cancel Booking</Text>
        </TouchableOpacity>
      )}
      {booking.status === 'completed' && (
        <View style={styles.rateRow}>
          <Text style={styles.rateLabel}>Rate this service:</Text>
          {[1, 2, 3, 4, 5].map(n => (
            <TouchableOpacity key={n}>
              <Text style={{ fontSize: 22, color: COLORS.star }}>⭐</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

export default function BookingsScreen({ navigation }) {
  const { getUpcomingBookings, getPastBookings, cancelBooking } = useApp();
  const [tab, setTab] = useState('upcoming');

  const upcoming = getUpcomingBookings();
  const past = getPastBookings();
  const data = tab === 'upcoming' ? upcoming : past;

  const handleCancel = (booking) => {
    Alert.alert('Cancel Booking', `Cancel "${booking.serviceName}"?`, [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, Cancel', style: 'destructive', onPress: () => cancelBooking(booking.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {[['upcoming', 'Upcoming', upcoming.length], ['past', 'Past', past.length]].map(([key, label, count]) => (
          <TouchableOpacity key={key} style={[styles.tab, tab === key && styles.tabActive]} onPress={() => setTab(key)}>
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>
              {label} {count > 0 && <Text style={styles.tabCount}>{count}</Text>}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {data.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>{tab === 'upcoming' ? '📅' : '📋'}</Text>
            <Text style={styles.emptyTitle}>No {tab} bookings</Text>
            <Text style={styles.emptySubTitle}>
              {tab === 'upcoming' ? 'Book a service to see it here' : 'Your completed bookings will show here'}
            </Text>
            {tab === 'upcoming' && (
              <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('Home')}>
                <Text style={styles.emptyBtnText}>Browse Services</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          data.map(b => (
            <BookingCard key={b.id} booking={b} onCancel={handleCancel} onTrack={(booking) => navigation.navigate('TrackingScreen', { bookingId: booking.id })} />
          ))
        )}
        <View style={{ height: SPACING.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  header: { padding: SPACING.lg, backgroundColor: COLORS.bg, borderBottomWidth: 1, borderColor: COLORS.border },
  headerTitle: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  tabs: { flexDirection: 'row', backgroundColor: COLORS.bg, borderBottomWidth: 1, borderColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primary },
  tabCount: { fontSize: 12, color: COLORS.primary },
  list: { padding: SPACING.md },
  card: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.xl, padding: SPACING.md,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: SPACING.sm },
  cardIcon: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardService: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  cardDate: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  statusBadge: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: COLORS.border, marginBottom: SPACING.sm },
  proRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  proAvatar: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  proAvatarText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  proName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  proRating: { fontSize: 12, color: COLORS.textMuted },
  price: { fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  cancelBtn: {
    marginTop: SPACING.sm, borderRadius: RADIUS.md,
    paddingVertical: 10, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.danger + '50', backgroundColor: '#FFF0F0',
  },
  cancelBtnText: { color: COLORS.danger, fontWeight: '700', fontSize: 13 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: SPACING.sm },
  rateLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600', marginRight: 4 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 56, marginBottom: 14 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  emptySubTitle: { fontSize: 14, color: COLORS.textMuted, marginTop: 4, textAlign: 'center' },
  emptyBtn: {
    marginTop: SPACING.md, backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md, paddingHorizontal: 24, paddingVertical: 12,
  },
  emptyBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
