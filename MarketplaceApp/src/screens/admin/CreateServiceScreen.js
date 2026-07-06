import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, ActivityIndicator,
  Image, Platform
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../../components/theme';

const API_BASE_URL = (typeof window !== 'undefined' && window.location.hostname) 
  ? `http://${window.location.hostname}:8083/api` 
  : 'http://localhost:8083/api';

export default function CreateServiceScreen({ navigation }) {
  const { categories, fetchCategories } = useApp();
  const [loading, setLoading] = useState(false);
  
  // Pick the first category by default if available
  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.id || null);
  const [selectedImages, setSelectedImages] = useState([]);

  const pickMultipleImages = () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      input.onchange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
          setSelectedImages(files);
        }
      };
      input.click();
    } else {
      Alert.alert('Warning', 'Multiple image upload is only supported on Web version.');
    }
  };

  const pickAndAppendImages = () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      input.onchange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
          setSelectedImages(prev => [...prev, ...files]);
        }
      };
      input.click();
    } else {
      Alert.alert('Warning', 'Multiple image upload is only supported on Web version.');
    }
  };

  const removeImage = (index) => {
    setSelectedImages(prev => prev.filter((_, idx) => idx !== index));
  };

  const getPreviewUrl = (file) => {
    if (!file) return null;
    return URL.createObjectURL(file);
  };

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    desc: '',
    price: '0',
    unit: 'job',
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
    if (!selectedCatId) {
      showMsg('Error', 'Please select a Category');
      return;
    }
    if (!formData.name || !formData.slug) {
      showMsg('Error', 'Name and Slug are required');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('slug', formData.slug);
      data.append('desc', formData.desc);
      data.append('price', String(parseInt(formData.price) || 0));
      data.append('unit', formData.unit);

      if (selectedImages && selectedImages.length > 0) {
        selectedImages.forEach((file) => {
          data.append('images', file);
        });
      }

      const response = await fetch(`${API_BASE_URL}/services/category/${selectedCatId}`, {
        method: 'POST',
        body: data
      });

      if (!response.ok) throw new Error('Failed to create service');
      
      await fetchCategories(); // Refresh global state to get new service
      navigation.navigate('AdminDashboard', { toastMessage: 'Service item created successfully!' });
    } catch (error) {
      console.error(error);
      showMsg('Error', 'Could not create service');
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
        <Text style={styles.headerTitle}>Create Service</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Select Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
            {categories.map(cat => (
              <TouchableOpacity 
                key={cat.id} 
                style={[styles.catPill, selectedCatId === cat.id && styles.catPillSelected]}
                onPress={() => setSelectedCatId(cat.id)}
              >
                <Text style={styles.catPillText}>{cat.icon} {cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Service Name</Text>
          <TextInput style={styles.input} value={formData.name} onChangeText={t => updateForm('name', t)} placeholder="e.g. Pest Control Full Home" />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Slug (Unique ID)</Text>
          <TextInput style={styles.input} value={formData.slug} onChangeText={t => updateForm('slug', t)} placeholder="e.g. pest-control-home" autoCapitalize="none" />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput style={styles.input} value={formData.desc} onChangeText={t => updateForm('desc', t)} placeholder="What's included?" multiline />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Service Images (Multiple)</Text>
          {selectedImages && selectedImages.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row', marginBottom: 10 }} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
              {selectedImages.map((file, idx) => (
                <View key={idx} style={{ width: 80, height: 80, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, position: 'relative' }}>
                  <Image source={{ uri: getPreviewUrl(file) }} style={{ width: '100%', height: '100%' }} />
                  <TouchableOpacity
                    onPress={() => removeImage(idx)}
                    style={{ position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                onPress={pickAndAppendImages}
                style={{ width: 80, height: 80, borderRadius: 8, borderStyle: 'dashed', borderWidth: 2, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bgSoft }}
              >
                <Text style={{ fontSize: 24, color: COLORS.textSecondary, fontWeight: '300' }}>+</Text>
              </TouchableOpacity>
            </ScrollView>
          ) : null}
          
          <TouchableOpacity
            style={styles.uploadBtn}
            onPress={selectedImages.length > 0 ? () => setSelectedImages([]) : pickMultipleImages}
          >
            <Text style={styles.uploadBtnText}>
              {selectedImages.length > 0 ? 'Clear All Selected Images' : 'Select Service Images'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Price (₹)</Text>
            <TextInput style={styles.input} value={formData.price} onChangeText={t => updateForm('price', t)} keyboardType="number-pad" />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: SPACING.md }]}>
            <Text style={styles.label}>Unit</Text>
            <TextInput style={styles.input} value={formData.unit} onChangeText={t => updateForm('unit', t)} placeholder="job, hr, visit" />
          </View>
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Save Service</Text>}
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
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  input: { backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 15, color: COLORS.textPrimary },
  row: { flexDirection: 'row' },
  catPill: { backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8 },
  catPillSelected: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  catPillText: { fontSize: 14, color: COLORS.textPrimary, fontWeight: '600' },
  submitBtn: { backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', marginTop: SPACING.xl },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  uploadBtn: {
    backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', justifyContent: 'center',
  },
  uploadBtnText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
});
