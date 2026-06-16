import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Animated, Alert, Platform
} from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';
import { useApp } from '../../context/AppContext';

function ProAvatar({ name, color, size = 56 }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: size * 0.36, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

export default function BookingConfirmedScreen({ route, navigation }) {
  const { booking: initialBooking, bookingId } = route.params || {};
  const [booking, setBooking] = useState(initialBooking || null);
  const scaleAnim = useState(new Animated.Value(0))[0];
  const { fetchBookingById, cancelBooking } = useApp();

  useEffect(() => {
    if (!booking && bookingId) {
      fetchBookingById(bookingId).then(data => {
        if (data) setBooking(data);
      });
    }
  }, [bookingId]);

  useEffect(() => {
    if (!booking) return;
    // Spring animation for checkmark
    Animated.spring(scaleAnim, {
      toValue: 1, tension: 80, friction: 6, useNativeDriver: true,
    }).start();

    if (booking.status !== 'searching' && booking.status !== 'SEARCHING') {
      // Normal behavior: Auto-redirect to Bookings page after 2.5 seconds
      const redirectTimer = setTimeout(() => {
        if (Platform.OS === 'web') {
          window.location.href = '/bookings';
        } else {
          navigation.reset({
            index: 0,
            routes: [{ name: 'MainTabs', params: { screen: 'Bookings' } }],
          });
        }
      }, 2500);
      return () => clearTimeout(redirectTimer);
    }
    
    let isCancelled = false;
    
    // For SEARCHING status, poll the backend every 3 seconds
    const interval = setInterval(async () => {
      if (isCancelled) return;
      const updated = await fetchBookingById(booking.id);
      if (updated && updated.status !== 'searching' && updated.status !== 'SEARCHING') {
        setBooking(updated);
        clearInterval(interval);
        setTimeout(() => {
          if (Platform.OS === 'web') {
            window.location.href = '/bookings';
          } else {
            navigation.reset({
              index: 0,
              routes: [{ name: 'MainTabs', params: { screen: 'Bookings' } }],
            });
          }
        }, 2000);
      }
    }, 3000);

    // Cancel after 30 seconds if still searching
    const timeout = setTimeout(async () => {
      isCancelled = true;
      clearInterval(interval);
      await cancelBooking(booking.id);
      Alert.alert("Timeout", "No professional is active for now. Your request has been cancelled.");
      navigation.navigate('MainTabs', { screen: 'Home' });
    }, 30000);

    return () => {
      isCancelled = true;
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [navigation, scaleAnim, booking?.id]);

  if (!booking) return <SafeAreaView style={styles.safe}><View style={styles.container}><Text>Loading...</Text></View></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Animated checkmark */}
        <Animated.View style={[styles.checkCircle, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.checkIcon}>✓</Text>
        </Animated.View>

        <Text style={styles.title}>Booking Confirmed!</Text>
        <Text style={styles.subtitle}>
          {booking.status === 'active'
            ? `Your Pro is on the way — arriving in ${booking.pro?.eta || 'shortly'}`
            : `Booked for ${booking.scheduledDate || booking.date} at ${booking.scheduledTime || booking.time}`}
        </Text>

        {/* Booking card */}
        <View style={styles.bookingCard}>
          {/* Pro info */}
          {booking.pro ? (
            <>
              <View style={styles.proSection}>
                <ProAvatar name={booking.pro.name} color={booking.pro.color} size={52} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.proLabel}>Your Pro</Text>
                  <Text style={styles.proName}>{booking.pro.name}</Text>
                  <View style={styles.proRating}>
                    <Text style={styles.ratingText}>⭐ {booking.pro.rating}</Text>
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✅ Verified</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View style={styles.divider} />
            </>
          ) : (
            <>
              <View style={styles.proSection}>
                <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center' }}>
                  <Text style={{ fontSize: 24 }}>🔍</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.proLabel}>Status</Text>
                  <Text style={styles.proName}>Assigning a Pro</Text>
                  <Text style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>We'll notify you once confirmed</Text>
                </View>
              </View>
              <View style={styles.divider} />
            </>
          )}

          {/* Details */}
          {[
            ['🏠', 'Service', `${booking.serviceName}`],
            ['📍', 'Address', booking.address],
            ['💰', 'Amount', `₹${booking.price}`],
            ['📋', 'Booking ID', `#${String(booking.id).slice(-6).toUpperCase()}`],
          ].map(([icon, label, value]) => (
            <View key={label} style={styles.detailRow}>
              <Text style={styles.detailIcon}>{icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ETA tracker (for instant bookings) */}
        {booking.status === 'active' && booking.pro && (
          <View style={styles.etaTracker}>
            <View style={styles.etaDot} />
            <View style={styles.etaLine} />
            <Text style={styles.etaHome}>🏠</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.etaLabel}>Pro is arriving in</Text>
              <Text style={styles.etaTime}>{booking.pro.eta}</Text>
            </View>
          </View>
        )}

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Bookings' })}>
              <Text style={styles.primaryBtnText}>View My Bookings</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.ghostBtn}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}>
              <Text style={styles.ghostBtnText}>Back to Home</Text>
            </TouchableOpacity>
          </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, padding: SPACING.lg, alignItems: 'center', justifyContent: 'center' },
  processingContainer: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  pulseCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.bgSoft, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.xl, borderWidth: 2, borderColor: COLORS.primary,
  },
  pulseIcon: { fontSize: 32 },
  checkCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center',
    marginTop: SPACING.xl, marginBottom: SPACING.lg,
    shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  checkIcon: { fontSize: 40, color: '#fff', fontWeight: '900' },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: SPACING.lg },
  bookingCard: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.xl, padding: SPACING.lg,
    width: '100%', borderWidth: 1, borderColor: COLORS.border, ...SHADOW.md,
    marginBottom: SPACING.md,
  },
  proSection: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: SPACING.md },
  proLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  proName: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  proRating: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  ratingText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  verifiedBadge: { backgroundColor: COLORS.accentLight, borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 2 },
  verifiedText: { fontSize: 11, fontWeight: '700', color: COLORS.accent },
  divider: { height: 1, backgroundColor: COLORS.border, marginBottom: SPACING.md },
  detailRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 10 },
  detailIcon: { fontSize: 16, marginTop: 2 },
  detailLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  detailValue: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 1 },
  etaTracker: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.textPrimary, borderRadius: RADIUS.lg,
    padding: SPACING.md, width: '100%', marginBottom: SPACING.md,
  },
  etaDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.accent },
  etaLine: { width: 24, height: 2, backgroundColor: 'rgba(255,255,255,0.3)' },
  etaHome: { fontSize: 22 },
  etaLabel: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  etaTime: { fontSize: 18, fontWeight: '900', color: '#fff' },
  actions: { width: '100%', gap: 10, marginTop: SPACING.sm },
  primaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    padding: SPACING.md + 2, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  ghostBtn: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.md,
    padding: SPACING.md, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  ghostBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.textSecondary },
});
