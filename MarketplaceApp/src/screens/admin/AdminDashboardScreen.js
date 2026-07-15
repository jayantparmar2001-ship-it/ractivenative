import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert, Image, Platform, Modal, TextInput
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';

export default function AdminDashboardScreen({ route, navigation }) {
  const { categories, deleteCategory, deleteService, fetchPendingProviders, approveProvider, rejectProvider, offers, addOffer, deleteOffer } = useApp();

  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [activeMenuType, setActiveMenuType] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const [newOfferText, setNewOfferText] = useState('');

  const [activeTab, setActiveTab] = useState('categories'); // 'categories', 'providers', 'offers'
  const [pendingProviders, setPendingProviders] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(false);

  const loadPendingProviders = async () => {
    setLoadingProviders(true);
    const data = await fetchPendingProviders();
    setPendingProviders(data);
    setLoadingProviders(false);
  };

  React.useEffect(() => {
    if (activeTab === 'providers') {
      loadPendingProviders();
    }
  }, [activeTab]);

  React.useEffect(() => {
    if (route.params?.toastMessage) {
      setToast(route.params.toastMessage);
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 1000);
      navigation.setParams({ toastMessage: undefined });
    }
  }, [route.params?.toastMessage]);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const confirmDeleteCategory = (cat) => {
    setDeleteTarget({ type: 'category', data: cat });
    setDeleteConfirmVisible(true);
  };

  const confirmDeleteService = (srv) => {
    setDeleteTarget({ type: 'service', data: srv });
    setDeleteConfirmVisible(true);
  };

  const confirmDeleteOffer = (off) => {
    setDeleteTarget({ type: 'offer', data: off });
    setDeleteConfirmVisible(true);
  };

  const toggleMenu = (type, id) => {
    if (activeMenuId === id && activeMenuType === type) {
      setActiveMenuId(null);
      setActiveMenuType(null);
    } else {
      setActiveMenuId(id);
      setActiveMenuType(type);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Profile' })} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {activeMenuId !== null && (
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => {
              setActiveMenuId(null);
              setActiveMenuType(null);
            }}
          />
        )}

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

        <View style={styles.tabsRow}>
          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'categories' && styles.tabBtnActive]}
            onPress={() => setActiveTab('categories')}
          >
            <Text style={[styles.tabText, activeTab === 'categories' && styles.tabTextActive]}>Categories</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'providers' && styles.tabBtnActive]}
            onPress={() => setActiveTab('providers')}
          >
            <Text style={[styles.tabText, activeTab === 'providers' && styles.tabTextActive]}>Providers</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'offers' && styles.tabBtnActive]}
            onPress={() => setActiveTab('offers')}
          >
            <Text style={[styles.tabText, activeTab === 'offers' && styles.tabTextActive]}>Offer Ticker</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'providers' ? (
          <View style={{ marginTop: SPACING.sm }}>
            <Text style={styles.sectionTitle}>Pending Providers ({pendingProviders.length})</Text>
            {loadingProviders ? (
              <Text style={{ textAlign: 'center', color: COLORS.textSecondary, marginVertical: 20 }}>Loading...</Text>
            ) : pendingProviders.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyEmoji}>🎉</Text>
                <Text style={styles.emptyText}>No pending provider requests!</Text>
              </View>
            ) : (
              pendingProviders.map((pro) => (
                <View key={pro.id} style={styles.proCard}>
                  <View style={styles.proInfo}>
                    <View style={styles.proAvatar}>
                      <Text style={styles.proAvatarText}>{pro.name.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.proName}>{pro.name}</Text>
                      <Text style={styles.proEmail}>{pro.email}</Text>
                    </View>
                  </View>
                  <View style={styles.proActions}>
                    <TouchableOpacity 
                      style={[styles.proBtn, styles.proBtnApprove]} 
                      onPress={async () => {
                        const res = await approveProvider(pro.id);
                        if (res.success) {
                          Alert.alert("Success", "Provider approved and notified!");
                          loadPendingProviders();
                        } else {
                          Alert.alert("Error", res.error);
                        }
                      }}
                    >
                      <Text style={styles.proBtnText}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.proBtn, styles.proBtnReject]} 
                      onPress={async () => {
                        Alert.alert(
                          "Reject Application",
                          `Are you sure you want to reject and delete registration for ${pro.name}?`,
                          [
                            { text: "Cancel", style: "cancel" },
                            {
                              text: "Reject",
                              style: "destructive",
                              onPress: async () => {
                                const res = await rejectProvider(pro.id);
                                if (res.success) {
                                  loadPendingProviders();
                                } else {
                                  Alert.alert("Error", res.error);
                                }
                              }
                            }
                          ]
                        );
                      }}
                    >
                      <Text style={[styles.proBtnText, { color: COLORS.danger }]}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        ) : activeTab === 'offers' ? (
          <View style={{ marginTop: SPACING.sm }}>
            <Text style={styles.sectionTitle}>Manage Offer Ticker</Text>
            
            <View style={styles.offerInputCard}>
              <TextInput
                style={styles.offerInput}
                placeholder="Enter new scrolling offer line (e.g. 🔥 Flat 50% Off)"
                placeholderTextColor={COLORS.textMuted}
                value={newOfferText}
                onChangeText={setNewOfferText}
              />
              <TouchableOpacity
                style={styles.offerAddBtn}
                onPress={async () => {
                  if (!newOfferText.trim()) return;
                  const res = await addOffer(newOfferText.trim());
                  if (res.success) {
                    setNewOfferText('');
                  } else {
                    Alert.alert("Error", res.error || "Failed to add offer");
                  }
                }}
              >
                <Text style={styles.offerAddBtnText}>Add Line</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.sectionTitle, { marginTop: SPACING.lg }]}>Active Offers ({offers?.length || 0})</Text>
            {(!offers || offers.length === 0) ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyEmoji}>📭</Text>
                <Text style={styles.emptyText}>No offer lines active. Marquee will be hidden.</Text>
              </View>
            ) : (
              offers.map((off) => (
                <View key={off.id} style={styles.offerLineCard}>
                  <Text style={styles.offerLineText}>{off.text}</Text>
                  <TouchableOpacity
                    style={styles.offerDeleteBtn}
                    onPress={() => confirmDeleteOffer(off)}
                  >
                    <Text style={styles.offerDeleteText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Existing Categories ({categories.length})</Text>

            {categories.map((cat) => {
              const isCatMenuOpen = activeMenuId === cat.id && activeMenuType === 'category';
              return (
                <View key={cat.id} style={[styles.categoryCard, isCatMenuOpen && { zIndex: 100 }]}>
                  <View style={[styles.catHeader, isCatMenuOpen && { zIndex: 100 }]}>
                    <View style={[styles.catIconBox, { backgroundColor: cat.colorLight, overflow: 'hidden' }]}>
                      {cat.imageUrl ? (
                        <Image source={{ uri: cat.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                      ) : (
                        <Text style={styles.catEmoji}>{cat.icon}</Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.catName}>{cat.name}</Text>
                      <Text style={styles.catSlug}>slug: {cat.slug} | dbId: {cat.id}</Text>
                    </View>
                    <View style={[styles.badge, cat.popular && styles.badgePopular]}>
                      <Text style={[styles.badgeText, cat.popular && styles.badgeTextPopular]}>
                        {cat.popular ? 'Popular' : 'Standard'}
                      </Text>
                    </View>
                    <View style={{ position: 'relative', zIndex: 10 }}>
                      <TouchableOpacity onPress={() => toggleMenu('category', cat.id)} style={styles.dotsBtn}>
                        <Text style={styles.dotsIcon}>⋮</Text>
                      </TouchableOpacity>
                      {isCatMenuOpen && (
                        <View style={styles.dropdownMenu}>
                          <TouchableOpacity 
                            style={styles.dropdownItem} 
                            onPress={() => {
                              setActiveMenuId(null);
                              setActiveMenuType(null);
                              navigation.navigate('CreateCategory', { category: cat });
                            }}
                          >
                            <Text style={styles.dropdownText}>✏️ Edit</Text>
                          </TouchableOpacity>
                          <TouchableOpacity 
                            style={[styles.dropdownItem, { borderTopWidth: 1, borderColor: COLORS.border }]} 
                            onPress={() => {
                              setActiveMenuId(null);
                              setActiveMenuType(null);
                              confirmDeleteCategory(cat);
                            }}
                          >
                            <Text style={[styles.dropdownText, { color: COLORS.danger }]}>🗑️ Delete</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={styles.serviceList}>
                    <Text style={styles.serviceHeader}>SERVICES AVAILABLE</Text>
                    {(!cat.services || cat.services.length === 0) && (
                      <Text style={{ fontSize: 13, color: COLORS.textMuted, fontStyle: 'italic' }}>No services added yet</Text>
                    )}
                    {cat.services && cat.services.map((srv) => {
                      const isSrvMenuOpen = activeMenuId === srv.id && activeMenuType === 'service';
                      return (
                        <View key={srv.id} style={[styles.serviceRowContainer, isSrvMenuOpen && { zIndex: 100 }]}>
                          <View style={styles.serviceMainRow}>
                            <Text style={styles.serviceName}>{srv.name}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <Text style={styles.servicePrice}>₹{srv.price}/{srv.unit}</Text>
                              <View style={{ position: 'relative', zIndex: 10 }}>
                                <TouchableOpacity onPress={() => toggleMenu('service', srv.id)} style={styles.dotsServiceBtn}>
                                  <Text style={styles.dotsIconSmall}>⋮</Text>
                                </TouchableOpacity>
                                {isSrvMenuOpen && (
                                  <View style={styles.dropdownMenu}>
                                    <TouchableOpacity 
                                      style={styles.dropdownItem} 
                                      onPress={() => {
                                        setActiveMenuId(null);
                                        setActiveMenuType(null);
                                        navigation.navigate('CreateService', { service: srv });
                                      }}
                                    >
                                      <Text style={styles.dropdownText}>✏️ Edit</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                      style={[styles.dropdownItem, { borderTopWidth: 1, borderColor: COLORS.border }]} 
                                      onPress={() => {
                                        setActiveMenuId(null);
                                        setActiveMenuType(null);
                                        confirmDeleteService(srv);
                                      }}
                                    >
                                      <Text style={[styles.dropdownText, { color: COLORS.danger }]}>🗑️ Delete</Text>
                                    </TouchableOpacity>
                                  </View>
                                )}
                              </View>
                            </View>
                          </View>

                          {/* Image Gallery Row */}
                          {srv.images && srv.images.length > 0 ? (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.serviceGallery}>
                              {srv.images.map((img, idx) => (
                                <Image 
                                  key={idx}
                                  source={{ uri: img }} 
                                  style={styles.galleryImage} 
                                />
                              ))}
                            </ScrollView>
                          ) : (
                            <Text style={styles.noImagesText}>No images uploaded</Text>
                          )}
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        visible={deleteConfirmVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteConfirmVisible(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmEmoji}>⚠️</Text>
            <Text style={styles.confirmTitle}>Confirm Delete</Text>
            <Text style={styles.confirmMsg}>
              {deleteTarget?.type === 'category'
                ? `Are you sure you want to delete category "${deleteTarget?.data?.name}"? This will also delete all its service items.`
                : deleteTarget?.type === 'offer'
                ? `Are you sure you want to delete this promotional offer line?`
                : `Are you sure you want to delete service "${deleteTarget?.data?.name}"?`}
            </Text>
            
            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={[styles.confirmBtn, styles.confirmBtnCancel]}
                onPress={() => setDeleteConfirmVisible(false)}
              >
                <Text style={styles.confirmBtnTextCancel}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.confirmBtn, styles.confirmBtnDelete]}
                onPress={async () => {
                  const target = deleteTarget;
                  setDeleteConfirmVisible(false);
                  if (target.type === 'category') {
                    const res = await deleteCategory(target.data.id);
                    if (!res.success) {
                      Alert.alert("Error", "Could not delete category");
                    }
                  } else if (target.type === 'offer') {
                    const res = await deleteOffer(target.data.id);
                    if (!res.success) {
                      Alert.alert("Error", res.error || "Could not delete offer");
                    }
                  } else {
                    const res = await deleteService(target.data.id);
                    if (!res.success) {
                      Alert.alert("Error", "Could not delete service");
                    }
                  }
                }}
              >
                <Text style={styles.confirmBtnTextDelete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {toast && (
        <View style={styles.toastContainer}>
          <Text style={styles.toastText}>✅ {toast}</Text>
        </View>
      )}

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
  serviceRowContainer: {
    backgroundColor: '#fff',
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  serviceMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceName: { fontSize: 13, color: COLORS.textPrimary },
  serviceGallery: {
    marginTop: 8,
    flexDirection: 'row',
  },
  galleryImage: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.xs,
    marginRight: 6,
    backgroundColor: COLORS.bgSoft,
  },
  noImagesText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
    fontStyle: 'italic',
  },
  servicePrice: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginRight: 8 },
  dotsBtn: { paddingHorizontal: 12, paddingVertical: 6, marginLeft: 8 },
  dotsIcon: { fontSize: 22, fontWeight: '900', color: COLORS.textSecondary },
  dotsServiceBtn: { paddingHorizontal: 10, paddingVertical: 4 },
  dotsIconSmall: { fontSize: 16, fontWeight: '900', color: COLORS.textMuted },
  dropdownMenu: {
    position: 'absolute',
    top: 36,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: 100,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  dropdownText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  confirmOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  confirmBox: {
    width: '90%', maxWidth: 340,
    backgroundColor: '#fff', borderRadius: RADIUS.lg,
    padding: SPACING.lg, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15, shadowRadius: 15, elevation: 10,
  },
  confirmEmoji: { fontSize: 32, marginBottom: SPACING.sm },
  confirmTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8 },
  confirmMsg: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: SPACING.lg },
  confirmActions: { flexDirection: 'row', gap: 12, width: '100%' },
  confirmBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  confirmBtnCancel: { backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border },
  confirmBtnDelete: { backgroundColor: '#fa5252' },
  confirmBtnTextCancel: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 14 },
  confirmBtnTextDelete: { color: '#fff', fontWeight: '700', fontSize: 14 },
  toastContainer: {
    position: 'absolute', bottom: 40, alignSelf: 'center',
    backgroundColor: '#ebfbee', paddingVertical: 10, paddingHorizontal: 20,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: '#d3f9d8',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 3, zIndex: 100,
  },
  toastText: { color: '#2b8a3e', fontSize: 13, fontWeight: '700' },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSoft,
    borderRadius: RADIUS.md,
    padding: 4,
    marginVertical: SPACING.md,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: RADIUS.md - 2,
  },
  tabBtnActive: {
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  emptyBox: {
    backgroundColor: COLORS.bgSoft,
    borderRadius: RADIUS.lg,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  proCard: {
    backgroundColor: '#fff',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  proInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  proAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  proAvatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  proName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  proEmail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  proActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
  },
  proBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proBtnApprove: {
    backgroundColor: COLORS.primary,
  },
  proBtnReject: {
    backgroundColor: '#FFF0F0',
    borderWidth: 1,
    borderColor: COLORS.danger + '30',
  },
  proBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  offerInputCard: {
    backgroundColor: '#fff',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  offerInput: {
    backgroundColor: COLORS.bgSoft,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  offerAddBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offerAddBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  offerLineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  offerLineText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  offerDeleteBtn: {
    padding: 6,
    marginLeft: 12,
  },
  offerDeleteText: {
    fontSize: 16,
  },
});
