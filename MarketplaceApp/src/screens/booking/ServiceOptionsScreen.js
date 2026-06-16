import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';

export default function ServiceOptionsScreen({ route, navigation }) {
  const { categoryId } = route.params;
  const { categories } = useApp();
  
  const [category, setCategory] = useState(() => categories.find(c => 
    String(c.id) === String(categoryId) || 
    (c.slug && c.slug.toLowerCase() === String(categoryId).toLowerCase()) ||
    (c.name && c.name.toLowerCase() === String(categoryId).toLowerCase())
  ));
  
  const [loading, setLoading] = useState(!category);
  const [selectedService, setSelectedService] = useState(null);

  React.useEffect(() => {
    const fetchDetailedCategory = async () => {
      try {
        const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
        const baseUrl = isSecure 
          ? 'https://golive-uplo.onrender.com'
          : (typeof window !== 'undefined' && window.location.hostname) 
            ? `http://${window.location.hostname}:8083` 
            : 'http://localhost:8083';
        const response = await fetch(`${baseUrl}/api/categories/id/${categoryId}`);
        if (response.ok) {
          const data = await response.json();
          setCategory(data);
        }
      } catch (error) {
        console.error('Failed to fetch category details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetailedCategory();
  }, [categoryId]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: COLORS.textSecondary }}>Loading details...</Text>
      </SafeAreaView>
    );
  }

  if (!category) return null;

  const handleSelect = (service) => {
    setSelectedService(service);
    navigation.navigate('BookingFlow', { category, service });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={[styles.headerIcon, { backgroundColor: category.colorLight }]}>
          <Text style={{ fontSize: 24 }}>{category.icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{category.name}</Text>
          <Text style={styles.headerSub}>{category.description}</Text>
        </View>
      </View>

      {/* ETA bar */}
      <View style={styles.etaBar}>
        <Text style={styles.etaText}>⚡ Pros available · Avg arrival {category.eta}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        <Text style={styles.sectionLabel}>Choose a service</Text>

        {category.services.map(service => (
          <TouchableOpacity
            key={service.id}
            style={[styles.serviceCard, selectedService?.id === service.id && styles.serviceCardSelected]}
            onPress={() => handleSelect(service)}
            activeOpacity={0.85}
          >
            <View style={styles.serviceLeft}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.serviceDesc}>{service.desc}</Text>
              {service.duration && (
                <View style={styles.durationRow}>
                  {service.duration.map(d => (
                    <View key={d} style={styles.durationPill}>
                      <Text style={styles.durationText}>{d}h</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
            <View style={styles.serviceRight}>
              <Text style={styles.servicePrice}>₹{service.price}</Text>
              <Text style={styles.serviceUnit}>/{service.unit}</Text>
              <View style={[styles.bookBtn, { backgroundColor: category.color }]}>
                <Text style={styles.bookBtnText}>Book</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Why trust us */}
        <View style={styles.trustBox}>
          <Text style={styles.trustTitle}>Why choose us?</Text>
          {[
            ['🛡️', 'Background verified professionals'],
            ['📋', 'Fully trained & certified'],
            ['💰', 'Price match guarantee'],
            ['🔄', 'Free reschedule up to 30 min before'],
          ].map(([icon, text]) => (
            <View key={text} style={styles.trustRow}>
              <Text style={styles.trustIcon}>{icon}</Text>
              <Text style={styles.trustText}>{text}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: SPACING.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: SPACING.md, borderBottomWidth: 1, borderColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 22, color: COLORS.textPrimary, fontWeight: '700' },
  headerIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary },
  etaBar: {
    backgroundColor: COLORS.accentLight, paddingHorizontal: SPACING.lg,
    paddingVertical: 8, borderBottomWidth: 1, borderColor: COLORS.accent + '30',
  },
  etaText: { fontSize: 13, fontWeight: '700', color: COLORS.accent },
  list: { padding: SPACING.md },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: SPACING.sm },
  serviceCard: {
    flexDirection: 'row', backgroundColor: COLORS.bg, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1.5, borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  serviceCardSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  serviceLeft: { flex: 1, paddingRight: SPACING.sm },
  serviceName: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  serviceDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 8 },
  durationRow: { flexDirection: 'row', gap: 6 },
  durationPill: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, borderColor: COLORS.border,
  },
  durationText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  serviceRight: { alignItems: 'flex-end', justifyContent: 'space-between' },
  servicePrice: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  serviceUnit: { fontSize: 12, color: COLORS.textMuted, marginTop: -4, marginBottom: 8 },
  bookBtn: { borderRadius: RADIUS.md, paddingHorizontal: 16, paddingVertical: 8 },
  bookBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  trustBox: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginTop: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
  },
  trustTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 10 },
  trustRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  trustIcon: { fontSize: 16 },
  trustText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
});
