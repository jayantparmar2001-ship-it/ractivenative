import React from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert, Image
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';

export default function AdminDashboardScreen({ navigation }) {
  const { categories, deleteCategory, deleteService } = useApp();

  const confirmDeleteCategory = (cat) => {
    Alert.alert(
      "Delete Category",
      `Are you sure you want to delete ${cat.name}? This will also delete all its services.`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            const res = await deleteCategory(cat.dbId);
            if (!res.success) {
              Alert.alert("Error", "Could not delete category");
            }
          }
        }
      ]
    );
  };

  const confirmDeleteService = (srv) => {
    Alert.alert(
      "Delete Service",
      `Are you sure you want to delete ${srv.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            const res = await deleteService(srv.id);
            if (!res.success) {
              Alert.alert("Error", "Could not delete service");
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.actionsRow}>
          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => navigation.navigate('CreateCategory')}
          >
            <Text style={styles.actionIcon}>📁</Text>
            <Text style={styles.actionText}>New Category</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: COLORS.accentLight, borderColor: COLORS.accent + '40' }]}
            onPress={() => navigation.navigate('CreateService')}
          >
            <Text style={styles.actionIcon}>🔧</Text>
            <Text style={[styles.actionText, { color: COLORS.accent }]}>New Service</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Existing Categories ({categories.length})</Text>

        {categories.map((cat) => (
          <View key={cat.id} style={styles.categoryCard}>
            <View style={styles.catHeader}>
              <View style={[styles.catIconBox, { backgroundColor: cat.colorLight, overflow: 'hidden' }]}>
                {cat.imageUrl ? (
                  <Image source={{ uri: cat.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                ) : (
                  <Text style={styles.catEmoji}>{cat.icon}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.catName}>{cat.name}</Text>
                <Text style={styles.catSlug}>slug: {cat.id} | dbId: {cat.dbId}</Text>
              </View>
              <View style={[styles.badge, cat.popular && styles.badgePopular]}>
                <Text style={[styles.badgeText, cat.popular && styles.badgeTextPopular]}>
                  {cat.popular ? 'Popular' : 'Standard'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => confirmDeleteCategory(cat)} style={styles.deleteBtn}>
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.serviceList}>
              <Text style={styles.serviceHeader}>Services ({cat.services?.length || 0}):</Text>
              {cat.services?.map(srv => (
                <View key={srv.id} style={styles.serviceRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.serviceName}>• {srv.name}</Text>
                    {srv.images && srv.images.length > 0 && (
                      <View style={{ flexDirection: 'row', gap: 4, marginTop: 4, marginLeft: 8 }}>
                        {srv.images.map((img, idx) => (
                          <Image key={idx} source={{ uri: img }} style={{ width: 30, height: 30, borderRadius: 4 }} resizeMode="cover" />
                        ))}
                      </View>
                    )}
                  </View>
                  <Text style={styles.servicePrice}>₹{srv.price}/{srv.unit}</Text>
                  <TouchableOpacity onPress={() => confirmDeleteService(srv)} style={styles.deleteServiceBtn}>
                    <Text style={styles.deleteIconSmall}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, backgroundColor: COLORS.bg, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backIcon: { fontSize: 24, color: COLORS.textPrimary },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  container: { padding: SPACING.md },
  actionsRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.xl },
  actionBtn: {
    flex: 1, backgroundColor: COLORS.primaryLight, padding: SPACING.md,
    borderRadius: RADIUS.md, alignItems: 'center', borderWidth: 1, borderColor: COLORS.primary + '40',
  },
  actionIcon: { fontSize: 24, marginBottom: 4 },
  actionText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.md },
  categoryCard: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: SPACING.md,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  catHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: SPACING.md },
  catIconBox: { width: 48, height: 48, borderRadius: RADIUS.md, justifyContent: 'center', alignItems: 'center' },
  catEmoji: { fontSize: 24 },
  catName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  catSlug: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, fontFamily: 'Courier' },
  badge: { backgroundColor: COLORS.bgSoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  badgePopular: { backgroundColor: '#FFF0F0' },
  badgeTextPopular: { color: COLORS.danger },
  serviceList: { backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.sm, padding: SPACING.sm },
  serviceHeader: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 8 },
  serviceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  serviceName: { fontSize: 13, color: COLORS.textPrimary },
  servicePrice: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginRight: 8 },
  deleteBtn: { padding: 4, marginLeft: 8 },
  deleteIcon: { fontSize: 18 },
  deleteServiceBtn: { padding: 4 },
  deleteIconSmall: { fontSize: 14 },
});
