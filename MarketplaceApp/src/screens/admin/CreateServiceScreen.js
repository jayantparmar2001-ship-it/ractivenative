import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, ActivityIndicator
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
  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.dbId || null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    desc: '',
    price: '0',
    unit: 'job',
  });

  const updateForm = (key, value) => setFormData(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    if (!selectedCatId) {
      Alert.alert('Error', 'Please select a Category');
      return;
    }
    if (!formData.name || !formData.slug) {
      Alert.alert('Error', 'Name and Slug are required');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/services/category/${selectedCatId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug,
          desc: formData.desc,
          price: parseInt(formData.price) || 0,
          unit: formData.unit
        })
      });

      if (!response.ok) throw new Error('Failed to create service');
      
      await fetchCategories(); // Refresh global state to get new service
      Alert.alert('Success', 'Service created successfully!');
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not create service');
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
                style={[styles.catPill, selectedCatId === cat.dbId && styles.catPillSelected]}
                onPress={() => setSelectedCatId(cat.dbId)}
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
});
