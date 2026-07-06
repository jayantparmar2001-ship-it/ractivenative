import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, Switch, ActivityIndicator,
  Image, Platform
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../../components/theme';

const API_BASE_URL = (typeof window !== 'undefined' && window.location.hostname) 
  ? `http://${window.location.hostname}:8083/api` 
  : 'http://localhost:8083/api';

export default function CreateCategoryScreen({ navigation }) {
  const { fetchCategories } = useApp();
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const pickImage = () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          setSelectedImage(file);
        }
      };
      input.click();
    } else {
      Alert.alert('Warning', 'Image upload is only supported on Web version.');
    }
  };

  const getPreviewUrl = (file) => {
    if (!file) return null;
    return URL.createObjectURL(file);
  };

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    icon: '📦',
    color: '#339AF0',
    colorLight: '#E3F2FD',
    description: '',
    pricingType: 'fixed',
    basePrice: '0',
    unit: 'job',
    popular: false,
    eta: '30 min',
  });

  const updateForm = (key, value) => setFormData(prev => ({ ...prev, [key]: value }));

  const showMsg = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.slug) {
      showMsg('Error', 'Name and Slug are required');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('slug', formData.slug);
      data.append('icon', formData.icon);
      data.append('color', formData.color);
      data.append('colorLight', formData.colorLight);
      data.append('description', formData.description);
      data.append('pricingType', formData.pricingType);
      data.append('basePrice', String(parseInt(formData.basePrice) || 0));
      data.append('unit', formData.unit);
      data.append('popular', String(formData.popular));
      data.append('eta', formData.eta);

      if (selectedImage) {
        data.append('image', selectedImage);
      }

      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'POST',
        body: data
      });

      if (!response.ok) throw new Error('Failed to create category');
      
      await fetchCategories(); // Refresh global state
      navigation.navigate('AdminDashboard', { toastMessage: 'Category created successfully!' });
    } catch (error) {
      console.error(error);
      showMsg('Error', 'Could not create category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Category</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} value={formData.name} onChangeText={t => updateForm('name', t)} placeholder="e.g. Pest Control" />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Slug (Unique ID)</Text>
          <TextInput style={styles.input} value={formData.slug} onChangeText={t => updateForm('slug', t)} placeholder="e.g. pest-control" autoCapitalize="none" />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Emoji Icon</Text>
            <TextInput style={styles.input} value={formData.icon} onChangeText={t => updateForm('icon', t)} />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: SPACING.md }]}>
            <Text style={styles.label}>ETA</Text>
            <TextInput style={styles.input} value={formData.eta} onChangeText={t => updateForm('eta', t)} placeholder="e.g. 10 min" />
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Color (Hex)</Text>
            <TextInput style={styles.input} value={formData.color} onChangeText={t => updateForm('color', t)} autoCapitalize="none" />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: SPACING.md }]}>
            <Text style={styles.label}>Light Color (Hex)</Text>
            <TextInput style={styles.input} value={formData.colorLight} onChangeText={t => updateForm('colorLight', t)} autoCapitalize="none" />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Category Cover Image</Text>
          {selectedImage && (
            <View style={{ marginBottom: 10, width: 120, height: 120, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border }}>
              <Image source={{ uri: getPreviewUrl(selectedImage) }} style={{ width: '100%', height: '100%' }} />
            </View>
          )}
          <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
            <Text style={styles.uploadBtnText}>
              {selectedImage ? 'Change Image' : 'Select Image File'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput style={styles.input} value={formData.description} onChangeText={t => updateForm('description', t)} placeholder="Short description" />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Pricing Type</Text>
            <TextInput style={styles.input} value={formData.pricingType} onChangeText={t => updateForm('pricingType', t)} placeholder="fixed or hourly" />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: SPACING.md }]}>
            <Text style={styles.label}>Base Price (₹)</Text>
            <TextInput style={styles.input} value={formData.basePrice} onChangeText={t => updateForm('basePrice', t)} keyboardType="number-pad" />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: SPACING.md }]}>
            <Text style={styles.label}>Unit</Text>
            <TextInput style={styles.input} value={formData.unit} onChangeText={t => updateForm('unit', t)} placeholder="job, hr, visit" />
          </View>
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.label}>Is Popular?</Text>
          <Switch value={formData.popular} onValueChange={v => updateForm('popular', v)} />
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Save Category</Text>}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backIcon: { fontSize: 24, color: COLORS.textPrimary },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  container: { padding: SPACING.md },
  formGroup: { marginBottom: SPACING.md },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  input: { backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 15, color: COLORS.textPrimary },
  row: { flexDirection: 'row' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.xl, paddingVertical: SPACING.sm },
  submitBtn: { backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  uploadBtn: {
    backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', justifyContent: 'center',
  },
  uploadBtnText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
});
