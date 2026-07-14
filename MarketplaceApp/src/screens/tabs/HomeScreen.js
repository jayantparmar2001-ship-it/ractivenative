import React, { useState, Component } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, ActivityIndicator, Image,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';
import LogoLoader from '../../components/LogoLoader';
import { CategoryGridSkeleton } from '../../components/Skeleton';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error("HomeScreen Error:", error, errorInfo); }
  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20}}>
          <Text style={{color: 'red', fontSize: 18, fontWeight: 'bold'}}>HomeScreen Crashed</Text>
          <Text style={{marginTop: 10}}>{this.state.error && this.state.error.toString()}</Text>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

function InitialsAvatar({ name, color, size = 32, url }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: COLORS.bgSoft }}
      />
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color || COLORS.primary, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: size * 0.38, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

function HomeScreenContent({ navigation }) {
  const { currentUser, activeBooking, getUpcomingBookings, categories, isCategoriesLoading } = useApp();
  const upcoming = getUpcomingBookings();
  const popularServices = categories ? categories.filter(c => c.popular) : [];
  const otherServices = categories ? categories.filter(c => !c.popular) : [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[0]}>

        {/* Sticky Header */}
        <View style={styles.header}>
          <View style={styles.locationRow}>
            <Text style={styles.locationIcon}>📍</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.locationLabel}>Deliver to</Text>
              <Text style={styles.locationAddr} numberOfLines={1}>{currentUser?.address || 'Set your address'}</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              <InitialsAvatar name={currentUser?.name} color={currentUser?.avatarColor} size={36} url={currentUser?.profilePicUrl} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Active booking banner */}
        {activeBooking && (
          <TouchableOpacity style={styles.activeBanner} onPress={() => navigation.navigate('Bookings')}>
            <View style={styles.activePulse} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeBannerTitle}>{activeBooking.serviceName} is arriving soon</Text>
              <Text style={styles.activeBannerSub}>Professional is on the way • ETA 10 mins</Text>
            </View>
            <Text style={styles.activeBannerArrow}>→</Text>
          </TouchableOpacity>
        )}

        {/* Hero Banner */}
        <View style={styles.hero}>
          <View style={styles.heroLeft}>
            <View style={styles.etaBadge}>
              <Text style={styles.etaBadgeText}>⚡ 10 Min Service</Text>
            </View>
            <Text style={styles.heroTitle}>GharSeva Experts</Text>
            <Text style={styles.heroSub}>Top-rated professionals for all your home needs.</Text>
          </View>
          <Text style={styles.heroEmoji}>🛠️</Text>
        </View>

        {/* Upcoming Bookings Horizontal Scroll */}
        {upcoming && upcoming.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Schedule</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Bookings')}><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {upcoming.slice(0, 3).map(b => (
                <View key={b.id} style={styles.upcomingCard}>
                  <View style={[styles.upcomingIcon, { backgroundColor: (b.categoryColor || '#ccc') + '20' }]}>
                    <Text style={{ fontSize: 24 }}>{b.categoryIcon}</Text>
                  </View>
                  <Text style={styles.upcomingName} numberOfLines={1}>{b.serviceName}</Text>
                  <Text style={styles.upcomingDate}>{b.date} · {b.time}</Text>
                  <View style={[styles.upcomingStatus, { backgroundColor: (b.status === 'active' || b.status === 'in_progress') ? COLORS.accentLight : COLORS.bgSoft }]}>
                    <Text style={[styles.upcomingStatusText, { color: (b.status === 'active' || b.status === 'in_progress') ? COLORS.accent : COLORS.textMuted }]}>
                      {b.status === 'active' ? '🟢 Active' : b.status === 'in_progress' ? '⚡ In Progress' : '📅 Upcoming'}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Popular Services Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Most Booked</Text>
          </View>

          {isCategoriesLoading ? (
            <CategoryGridSkeleton />
          ) : (
            <>
              <View style={styles.tileGrid}>
                {popularServices.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={styles.tile}
                    onPress={() => navigation.navigate('ServiceOptions', { categoryId: category.id })}
                  >
                    <View style={[styles.tileIcon, { backgroundColor: category.colorLight, overflow: 'hidden' }]}>
                      {category.imageUrl ? (
                        <Image source={{ uri: category.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                      ) : (
                        <Text style={styles.tileEmoji}>{category.icon}</Text>
                      )}
                    </View>
                    <Text style={styles.tileName}>{category.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Other Services Section */}
              <View style={[styles.sectionHeader, { marginTop: SPACING.md }]}>
                <Text style={styles.sectionTitle}>More Services</Text>
              </View>

              <View style={styles.tileGrid}>
                {otherServices.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={styles.tile}
                    onPress={() => navigation.navigate('ServiceOptions', { categoryId: category.id })}
                  >
                    <View style={[styles.tileIcon, { backgroundColor: category.colorLight, overflow: 'hidden' }]}>
                      {category.imageUrl ? (
                        <Image source={{ uri: category.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                      ) : (
                        <Text style={styles.tileEmoji}>{category.icon}</Text>
                      )}
                    </View>
                    <Text style={styles.tileName}>{category.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>

        {/* Trust strip */}
        <View style={styles.trustStrip}>
          {[
            { icon: '✅', text: 'Background Verified' },
            { icon: '💳', text: 'Secure Payments' },
            { icon: '🔄', text: 'Free Reschedule' },
            { icon: '⭐', text: '4.9★ Rated' },
          ].map((t, i) => (
            <View key={i} style={styles.trustItem}>
              <Text style={styles.trustIcon}>{t.icon}</Text>
              <Text style={styles.trustText}>{t.text}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: SPACING.xl }} />
      </ScrollView>

      {/* Floating Chat Button */}
      <TouchableOpacity 
        style={styles.chatFab}
        onPress={() => navigation.navigate('Chat')}
        activeOpacity={0.9}
      >
        <Text style={styles.chatFabEmoji}>🤖</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default function HomeScreen(props) {
  return (
    <ErrorBoundary>
      <HomeScreenContent {...props} />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  header: {
    backgroundColor: COLORS.bg, paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md, borderBottomWidth: 1, borderColor: COLORS.border,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  locationIcon: { fontSize: 18 },
  locationLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  locationAddr: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  activeBanner: {
    backgroundColor: COLORS.textPrimary, marginHorizontal: SPACING.md,
    marginTop: SPACING.md, borderRadius: RADIUS.lg, padding: SPACING.md,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  activePulse: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: '#1DB954',
  },
  activeBannerTitle: { color: '#fff', fontWeight: '800', fontSize: 14 },
  activeBannerSub: { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 2 },
  activeBannerArrow: { color: '#fff', fontSize: 22 },
  hero: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.primary, margin: SPACING.md, borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  heroLeft: { flex: 1 },
  heroTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4, marginBottom: 10 },
  etaBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start',
  },
  etaBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  heroEmoji: { fontSize: 52, marginLeft: SPACING.md },
  section: { paddingHorizontal: SPACING.md, marginBottom: SPACING.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '47%', backgroundColor: COLORS.bg, borderRadius: RADIUS.lg,
    padding: SPACING.md, ...SHADOW.sm, position: 'relative',
  },
  tileIcon: {
    width: 52, height: 52, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', marginBottom: 8,
  },
  tileEmoji: { fontSize: 28 },
  tileName: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 2 },
  tilePrice: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  popularBadge: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  popularText: { fontSize: 10, color: '#fff', fontWeight: '700' },
  upcomingCard: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.lg, padding: SPACING.md,
    width: 160, ...SHADOW.sm,
  },
  upcomingIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  upcomingName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  upcomingDate: { fontSize: 11, color: COLORS.textMuted, marginBottom: 6 },
  upcomingStatus: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  upcomingStatusText: { fontSize: 11, fontWeight: '700' },
  trustStrip: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    marginHorizontal: SPACING.md, marginBottom: SPACING.md,
  },
  trustItem: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.bg, borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 7, ...SHADOW.sm,
  },
  trustIcon: { fontSize: 13 },
  trustText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chatFab: {
    position: 'absolute', bottom: 20, right: 20,
    width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  chatFabEmoji: { fontSize: 32 },
});
