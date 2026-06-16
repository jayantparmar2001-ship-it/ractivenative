import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, Switch, TouchableOpacity } from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../../components/theme';

export default function ProviderDashboardScreen({ navigation }) {
  const { currentUser, bookings, updateProviderStatus, logout } = useApp();
  const [isUpdating, setIsUpdating] = useState(false);

  const toggleStatus = async () => {
    setIsUpdating(true);
    const newStatus = !currentUser.isAvailable;
    const result = await updateProviderStatus(currentUser.id, newStatus);
    setIsUpdating(false);
    if (!result.success) {
      alert(result.error);
    }
  };

  const renderBooking = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.serviceName}>{item.serviceName}</Text>
        <Text style={[styles.status, item.status === 'active' ? styles.statusActive : styles.statusUpcoming]}>
          {item.status.toUpperCase()}
        </Text>
      </View>
      <Text style={styles.date}>{item.scheduledDate ? `${item.scheduledDate} ${item.scheduledTime}` : 'ASAP'}</Text>
      <Text style={styles.address}>📍 {item.address}</Text>
      <Text style={styles.price}>₹{item.price}</Text>
      {item.notes ? <Text style={styles.notes}>📝 {item.notes}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Provider Dashboard</Text>
          <Text style={styles.email}>{currentUser?.email}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statusSection}>
        <Text style={styles.statusLabel}>Accepting New Jobs?</Text>
        <Switch
          value={currentUser?.isAvailable}
          onValueChange={toggleStatus}
          disabled={isUpdating}
          trackColor={{ false: COLORS.border, true: COLORS.success || '#10b981' }}
          thumbColor={Platform.OS === 'ios' ? '#fff' : (currentUser?.isAvailable ? '#fff' : '#f4f3f4')}
        />
      </View>

      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>My Assigned Jobs</Text>
        {bookings && bookings.length > 0 ? (
          <FlatList
            data={bookings}
            keyExtractor={item => item.id.toString()}
            renderItem={renderBooking}
            contentContainerStyle={{ paddingBottom: SPACING.xl }}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>😴</Text>
            <Text style={styles.emptyText}>No assigned jobs yet.</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.border 
  },
  greeting: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  email: { fontSize: 14, color: COLORS.textSecondary },
  logoutBtn: { backgroundColor: COLORS.danger + '20', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.md },
  logoutText: { color: COLORS.danger, fontWeight: '700', fontSize: 12 },
  
  statusSection: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.bgSoft, margin: SPACING.lg, padding: SPACING.lg,
    borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border
  },
  statusLabel: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
  
  listContainer: { flex: 1, paddingHorizontal: SPACING.lg },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  
  card: {
    backgroundColor: COLORS.bgSoft, padding: SPACING.md, borderRadius: RADIUS.md,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  serviceName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  status: { fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.sm },
  statusActive: { backgroundColor: COLORS.success + '20', color: COLORS.success },
  statusUpcoming: { backgroundColor: COLORS.primary + '20', color: COLORS.primary },
  
  date: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 4 },
  address: { fontSize: 14, color: COLORS.textPrimary, marginBottom: 4 },
  price: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginTop: 4 },
  notes: { fontSize: 12, color: COLORS.textMuted, fontStyle: 'italic', marginTop: 8 },
  
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 16, color: COLORS.textSecondary, fontWeight: '500' }
});
