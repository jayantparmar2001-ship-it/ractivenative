import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Switch, Alert, Modal, TextInput, ActivityIndicator, Platform
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { ADMIN_COLORS, SPACING, RADIUS, SHADOW } from '../../../components/theme';
import { API_BASE_URL } from '../../../config/env';

export default function CategoriesTab({ navigation, confirmDeleteCategory, confirmDeleteService }) {
  const { categories = [], fetchCategories } = useApp();
  const [localCategories, setLocalCategories] = useState(categories);
  const [expandedCatId, setExpandedCatId] = useState(null);

  // Loading indicator states for inline toggles
  const [togglingCatId, setTogglingCatId] = useState(null);
  const [togglingSrvId, setTogglingSrvId] = useState(null);

  // Modal States
  const [catModalVisible, setCatModalVisible] = useState(false);
  const [catEditTarget, setCatEditTarget] = useState(null); // null for create, object for edit
  const [catLoading, setCatLoading] = useState(false);

  const [srvModalVisible, setSrvModalVisible] = useState(false);
  const [srvEditTarget, setSrvEditTarget] = useState(null); // null for create, object for edit
  const [srvCategoryId, setSrvCategoryId] = useState(null);
  const [srvLoading, setSrvLoading] = useState(false);

  // Form States - Category
  const [catForm, setCatForm] = useState({
    name: '', slug: '', icon: '📦', color: '#4f46e5',
    colorLight: '#e0e7ff', description: '', pricingType: 'fixed',
    basePrice: '0', unit: 'job', popular: false, active: true
  });

  // Form States - Service
  const [srvForm, setSrvForm] = useState({
    name: '', slug: '', desc: '', price: '0', unit: 'job', active: true
  });

  // Sync localCategories copy with global context categories when loaded
  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  useEffect(() => {
    fetchCategories(true);
  }, []);

  const toggleExpand = (catId) => {
    setExpandedCatId(expandedCatId === catId ? null : catId);
  };

  const handleOpenCatModal = (cat = null) => {
    if (cat) {
      setCatEditTarget(cat);
      setCatForm({
        name: cat.name || '',
        slug: cat.slug || '',
        icon: cat.icon || '📦',
        color: cat.color || '#4f46e5',
        colorLight: cat.colorLight || '#e0e7ff',
        description: cat.description || '',
        pricingType: cat.pricingType || 'fixed',
        basePrice: cat.basePrice ? String(cat.basePrice) : '0',
        unit: cat.unit || 'job',
        popular: cat.popular || false,
        active: cat.active ?? true
      });
    } else {
      setCatEditTarget(null);
      setCatForm({
        name: '', slug: '', icon: '📦', color: '#4f46e5',
        colorLight: '#e0e7ff', description: '', pricingType: 'fixed',
        basePrice: '0', unit: 'job', popular: false, active: true
      });
    }
    setCatModalVisible(true);
  };

  const handleOpenSrvModal = (srv = null, catId = null) => {
    if (srv) {
      setSrvEditTarget(srv);
      setSrvCategoryId(catId);
      setSrvForm({
        name: srv.name || '',
        slug: srv.slug || '',
        desc: srv.desc || '',
        price: srv.price ? String(srv.price) : '0',
        unit: srv.unit || 'job',
        active: srv.active ?? true
      });
    } else {
      setSrvEditTarget(null);
      setSrvCategoryId(catId);
      setSrvForm({
        name: '', slug: '', desc: '', price: '0', unit: 'job', active: true
      });
    }
    setSrvModalVisible(true);
  };

  const handleSaveCategory = async () => {
    if (!catForm.name || !catForm.slug) {
      Alert.alert('Error', 'Name and Slug are required');
      return;
    }

    setCatLoading(true);
    try {
      const data = new FormData();
      data.append('name', catForm.name);
      data.append('slug', catForm.slug);
      data.append('icon', catForm.icon);
      data.append('color', catForm.color);
      data.append('colorLight', catForm.colorLight);
      data.append('description', catForm.description);
      data.append('pricingType', catForm.pricingType);
      data.append('basePrice', String(parseInt(catForm.basePrice) || 0));
      data.append('unit', catForm.unit);
      data.append('popular', String(catForm.popular));
      data.append('active', String(catForm.active));
      data.append('eta', '30 min');

      const isEdit = !!catEditTarget;
      const url = isEdit
        ? `${API_BASE_URL}/categories/${catEditTarget.id}`
        : `${API_BASE_URL}/categories`;

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: data
      });

      if (!response.ok) throw new Error(isEdit ? 'Failed to update category' : 'Failed to create category');
      
      await fetchCategories(true);
      setCatModalVisible(false);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setCatLoading(false);
    }
  };

  const handleSaveService = async () => {
    if (!srvForm.name || !srvForm.slug) {
      Alert.alert('Error', 'Name and Slug are required');
      return;
    }

    setSrvLoading(true);
    try {
      const data = new FormData();
      data.append('name', srvForm.name);
      data.append('slug', srvForm.slug);
      data.append('desc', srvForm.desc);
      data.append('price', String(parseInt(srvForm.price) || 0));
      data.append('unit', srvForm.unit);
      data.append('active', String(srvForm.active));

      const isEdit = !!srvEditTarget;
      const url = isEdit
        ? `${API_BASE_URL}/services/${srvEditTarget.id}`
        : `${API_BASE_URL}/services/category/${srvCategoryId}`;

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: data
      });

      if (!response.ok) throw new Error(isEdit ? 'Failed to update service' : 'Failed to create service');

      await fetchCategories(true);
      setSrvModalVisible(false);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSrvLoading(false);
    }
  };

  const handleToggleCategoryActive = async (cat) => {
    const nextActive = !cat.active;
    
    // Set loading indicator
    setTogglingCatId(cat.id);

    // 1. Optimistic Update (Instantly update local UI copy)
    const updatedCategories = localCategories.map((c) => {
      if (c.id === cat.id) {
        return { ...c, active: nextActive };
      }
      return c;
    });
    setLocalCategories(updatedCategories);

    // 2. Perform API call in background
    try {
      const data = new FormData();
      data.append('name', cat.name);
      data.append('slug', cat.slug);
      data.append('icon', cat.icon || '');
      data.append('color', cat.color || '');
      data.append('colorLight', cat.colorLight || '');
      data.append('description', cat.description || '');
      data.append('pricingType', cat.pricingType || '');
      data.append('basePrice', String(cat.basePrice || 0));
      data.append('unit', cat.unit || 'job');
      data.append('popular', String(cat.popular));
      data.append('active', String(nextActive));

      const response = await fetch(`${API_BASE_URL}/categories/${cat.id}`, {
        method: 'PUT',
        body: data,
      });

      if (!response.ok) throw new Error('Failed to update active state');
      await fetchCategories(true);
    } catch (e) {
      // Revert if error
      setLocalCategories(categories);
      Alert.alert('Error', 'Could not update category status: ' + e.message);
    } finally {
      setTogglingCatId(null);
    }
  };

  const handleToggleServiceActive = async (srv) => {
    const nextActive = !srv.active;

    // Set loading indicator
    setTogglingSrvId(srv.id);

    // 1. Optimistic Update (Instantly update local UI copy)
    const updatedCategories = localCategories.map((c) => {
      if (c.services) {
        const updatedServices = c.services.map((s) => {
          if (s.id === srv.id) {
            return { ...s, active: nextActive };
          }
          return s;
        });
        return { ...c, services: updatedServices };
      }
      return c;
    });
    setLocalCategories(updatedCategories);

    // 2. Perform API call in background
    try {
      const data = new FormData();
      data.append('name', srv.name);
      data.append('slug', srv.slug || '');
      data.append('desc', srv.desc || '');
      data.append('price', String(srv.price || 0));
      data.append('unit', srv.unit || 'job');
      data.append('active', String(nextActive));

      const response = await fetch(`${API_BASE_URL}/services/${srv.id}`, {
        method: 'PUT',
        body: data,
      });

      if (!response.ok) throw new Error('Failed to update active state');
      await fetchCategories(true);
    } catch (e) {
      // Revert if error
      setLocalCategories(categories);
      Alert.alert('Error', 'Could not update service status: ' + e.message);
    } finally {
      setTogglingSrvId(null);
    }
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Categories Header */}
      <View style={styles.tabHeader}>
        <View>
          <Text style={styles.tabTitle}>Categories & Subcategories</Text>
          <Text style={styles.tabSubTitle}>{localCategories.length} main categories</Text>
        </View>
        <TouchableOpacity
          style={styles.addCatBtn}
          onPress={() => handleOpenCatModal()}
        >
          <Text style={styles.addCatBtnText}>+ Add Category</Text>
        </TouchableOpacity>
      </View>

      {localCategories.map((cat) => {
        const isExpanded = expandedCatId === cat.id;
        const subCount = cat.services?.length || 0;

        return (
          <View key={cat.id} style={styles.card}>
            {/* Category Row */}
            <View style={styles.catHeader}>
              <TouchableOpacity onPress={() => toggleExpand(cat.id)} style={styles.catMainInfo}>
                <View style={[styles.iconBox, { backgroundColor: cat.colorLight || '#FFF' }]}>
                  {cat.imageUrl ? (
                    <Image source={{ uri: cat.imageUrl }} style={styles.catImg} />
                  ) : (
                    <Text style={{ fontSize: 20 }}>{cat.icon || '📁'}</Text>
                  )}
                </View>
                <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                  <Text style={styles.catName}>{cat.name}</Text>
                  <Text style={styles.catSub}>{subCount} services</Text>
                </View>
              </TouchableOpacity>

              {/* Status Button with Spinner */}
              <View style={styles.switchCol}>
                <TouchableOpacity
                  style={[
                    styles.statusPill,
                    { backgroundColor: cat.active !== false ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)' }
                  ]}
                  onPress={() => handleToggleCategoryActive(cat)}
                  disabled={togglingCatId === cat.id}
                >
                  {togglingCatId === cat.id ? (
                    <ActivityIndicator size="small" color={cat.active !== false ? ADMIN_COLORS.accent : ADMIN_COLORS.danger} style={{ transform: [{ scale: 0.8 }] }} />
                  ) : (
                    <Text style={[styles.statusPillText, { color: cat.active !== false ? ADMIN_COLORS.accent : ADMIN_COLORS.danger }]}>
                      {cat.active !== false ? 'Active' : 'Inactive'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Edit/Delete Actions */}
              <View style={styles.catActions}>
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={() => handleOpenCatModal(cat)}
                >
                  <Text style={{ fontSize: 16 }}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={() => confirmDeleteCategory(cat)}
                >
                  <Text style={{ fontSize: 16 }}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Expandable Services list */}
            {isExpanded && (
              <View style={styles.serviceSection}>
                <View style={styles.serviceSectionHeader}>
                  <Text style={styles.serviceSectionTitle}>SERVICES AVAILABLE</Text>
                  <TouchableOpacity
                    style={styles.addSubBtn}
                    onPress={() => handleOpenSrvModal(null, cat.id)}
                  >
                    <Text style={styles.addSubText}>+ Add Service</Text>
                  </TouchableOpacity>
                </View>

                {subCount === 0 ? (
                  <Text style={styles.emptyText}>No services added to this category yet.</Text>
                ) : (
                  cat.services.map((srv) => (
                    <View key={srv.id} style={styles.serviceRow}>
                      <View style={styles.serviceMain}>
                        <View style={styles.serviceThumbBox}>
                          {srv.images && srv.images[0] ? (
                            <Image source={{ uri: srv.images[0] }} style={styles.serviceThumb} />
                          ) : (
                            <Text style={{ fontSize: 16 }}>🔧</Text>
                          )}
                        </View>
                        <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                          <Text style={styles.serviceName}>{srv.name}</Text>
                          <Text style={styles.serviceDesc} numberOfLines={1}>{srv.desc || 'No description'}</Text>
                          <Text style={styles.servicePrice}>₹{srv.price} / {srv.unit}</Text>
                        </View>
                      </View>

                      {/* Status Button with Spinner */}
                      <View style={[styles.switchCol, { marginRight: 8 }]}>
                        <TouchableOpacity
                          style={[
                            styles.statusPillSmall,
                            { backgroundColor: srv.active !== false ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)' }
                          ]}
                          onPress={() => handleToggleServiceActive(srv)}
                          disabled={togglingSrvId === srv.id}
                        >
                          {togglingSrvId === srv.id ? (
                            <ActivityIndicator size="small" color={srv.active !== false ? ADMIN_COLORS.accent : ADMIN_COLORS.danger} style={{ transform: [{ scale: 0.7 }] }} />
                          ) : (
                            <Text style={[styles.statusPillTextSmall, { color: srv.active !== false ? ADMIN_COLORS.accent : ADMIN_COLORS.danger }]}>
                              {srv.active !== false ? 'Active' : 'Inactive'}
                            </Text>
                          )}
                        </TouchableOpacity>
                      </View>

                      {/* Service Actions */}
                      <View style={styles.serviceActions}>
                        <TouchableOpacity
                          style={styles.actionIconBtnSmall}
                          onPress={() => handleOpenSrvModal(srv, cat.id)}
                        >
                          <Text style={{ fontSize: 13 }}>✏️</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionIconBtnSmall}
                          onPress={() => confirmDeleteService(srv)}
                        >
                          <Text style={{ fontSize: 13 }}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        );
      })}

      {/* ================= CATEGORY CREATE/EDIT MODAL CARD ================= */}
      <Modal
        visible={catModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setCatModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{catEditTarget ? 'Edit Category' : 'Add Category'}</Text>
              <TouchableOpacity onPress={() => setCatModalVisible(false)}>
                <Text style={{ fontSize: 20, color: ADMIN_COLORS.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1, padding: 20 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Category Name</Text>
                <TextInput
                  style={styles.input}
                  value={catForm.name}
                  onChangeText={(t) => setCatForm({ ...catForm, name: t })}
                  placeholder="e.g. Plumbing"
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Slug (Unique ID)</Text>
                <TextInput
                  style={styles.input}
                  value={catForm.slug}
                  onChangeText={(t) => setCatForm({ ...catForm, slug: t })}
                  placeholder="e.g. plumbing"
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Emoji Icon</Text>
                  <TextInput
                    style={styles.input}
                    value={catForm.icon}
                    onChangeText={(t) => setCatForm({ ...catForm, icon: t })}
                  />
                </View>
                <View style={[styles.formGroup, { flex: 2, marginLeft: 12 }]}>
                  <Text style={styles.label}>Brand Color (HEX)</Text>
                  <TextInput
                    style={styles.input}
                    value={catForm.color}
                    onChangeText={(t) => setCatForm({ ...catForm, color: t })}
                    placeholder="#4f46e5"
                    placeholderTextColor={ADMIN_COLORS.textMuted}
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={styles.input}
                  value={catForm.description}
                  onChangeText={(t) => setCatForm({ ...catForm, description: t })}
                  placeholder="Describe category scope..."
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1.2 }]}>
                  <Text style={styles.label}>Price (₹)</Text>
                  <TextInput
                    style={styles.input}
                    value={catForm.basePrice}
                    onChangeText={(t) => setCatForm({ ...catForm, basePrice: t })}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 12 }]}>
                  <Text style={styles.label}>Unit</Text>
                  <TextInput
                    style={styles.input}
                    value={catForm.unit}
                    onChangeText={(t) => setCatForm({ ...catForm, unit: t })}
                    placeholder="job or hr"
                    placeholderTextColor={ADMIN_COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.label}>Is Popular?</Text>
                <Switch
                  value={catForm.popular}
                  onValueChange={(v) => setCatForm({ ...catForm, popular: v })}
                  trackColor={{ false: '#cbd5e1', true: ADMIN_COLORS.primary }}
                />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.label}>Is Active?</Text>
                <Switch
                  value={catForm.active}
                  onValueChange={(v) => setCatForm({ ...catForm, active: v })}
                  trackColor={{ false: '#cbd5e1', true: ADMIN_COLORS.primary }}
                />
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveCategory} disabled={catLoading}>
                {catLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Category</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ================= SERVICE CREATE/EDIT MODAL CARD ================= */}
      <Modal
        visible={srvModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSrvModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{srvEditTarget ? 'Edit Service' : 'Add Service'}</Text>
              <TouchableOpacity onPress={() => setSrvModalVisible(false)}>
                <Text style={{ fontSize: 20, color: ADMIN_COLORS.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1, padding: 20 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Service Name</Text>
                <TextInput
                  style={styles.input}
                  value={srvForm.name}
                  onChangeText={(t) => setSrvForm({ ...srvForm, name: t })}
                  placeholder="e.g. Deep Cleaning"
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Slug (Unique ID)</Text>
                <TextInput
                  style={styles.input}
                  value={srvForm.slug}
                  onChangeText={(t) => setSrvForm({ ...srvForm, slug: t })}
                  placeholder="e.g. deep-cleaning"
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, { height: 60, textAlignVertical: 'top' }]}
                  value={srvForm.desc}
                  onChangeText={(t) => setSrvForm({ ...srvForm, desc: t })}
                  placeholder="Describe service features..."
                  placeholderTextColor={ADMIN_COLORS.textMuted}
                  multiline
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1.2 }]}>
                  <Text style={styles.label}>Price (₹)</Text>
                  <TextInput
                    style={styles.input}
                    value={srvForm.price}
                    onChangeText={(t) => setSrvForm({ ...srvForm, price: t })}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 12 }]}>
                  <Text style={styles.label}>Unit</Text>
                  <TextInput
                    style={styles.input}
                    value={srvForm.unit}
                    onChangeText={(t) => setSrvForm({ ...srvForm, unit: t })}
                    placeholder="job or hr"
                    placeholderTextColor={ADMIN_COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.label}>Is Active?</Text>
                <Switch
                  value={srvForm.active}
                  onValueChange={(v) => setSrvForm({ ...srvForm, active: v })}
                  trackColor={{ false: '#cbd5e1', true: ADMIN_COLORS.primary }}
                />
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveService} disabled={srvLoading}>
                {srvLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Service</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
  },
  container: {
    paddingVertical: SPACING.sm,
  },
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.bgCard,
    padding: 16,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.sm,
  },
  tabTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  tabSubTitle: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginTop: 2,
  },
  addCatBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.primary,
  },
  addCatBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  card: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  catMainInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  catImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  catName: {
    fontSize: 15,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  catSub: {
    fontSize: 12,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 2,
  },
  switchCol: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.sm,
  },
  switchLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: ADMIN_COLORS.textMuted,
    marginTop: 2,
  },
  catActions: {
    flexDirection: 'row',
    gap: 4,
    marginLeft: SPACING.sm,
  },
  actionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.bgSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  serviceSection: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: ADMIN_COLORS.border,
  },
  serviceSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  serviceSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: ADMIN_COLORS.textSecondary,
    letterSpacing: 0.5,
  },
  addSubBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.primaryLight,
  },
  addSubText: {
    fontSize: 11,
    fontWeight: '700',
    color: ADMIN_COLORS.primary,
  },
  emptyText: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: SPACING.md,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.bgCard,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '50',
  },
  serviceMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceThumbBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.bgSoft,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '30',
  },
  serviceThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  serviceName: {
    fontSize: 13,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  serviceDesc: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginTop: 1,
  },
  servicePrice: {
    fontSize: 12,
    fontWeight: '800',
    color: ADMIN_COLORS.textSecondary,
    marginTop: 3,
  },
  serviceActions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionIconBtnSmall: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: ADMIN_COLORS.bgSoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  modalContent: {
    width: '90%',
    maxWidth: 480,
    maxHeight: '85%',
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.lg,
    paddingTop: SPACING.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.md,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  formGroup: {
    marginBottom: SPACING.md,
  },
  formRow: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    fontSize: 14,
    color: ADMIN_COLORS.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  saveBtn: {
    backgroundColor: ADMIN_COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },

  // Inline Status Pills
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 70,
    height: 28,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusPillSmall: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
    height: 22,
  },
  statusPillTextSmall: {
    fontSize: 10,
    fontWeight: '800',
  },
});
