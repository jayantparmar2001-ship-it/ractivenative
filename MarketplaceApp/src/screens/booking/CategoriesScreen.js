import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Image } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '../../context/AppContext';

export default function CategoriesScreen({ navigation }) {
  const { categories } = useApp();

  return (
    <SafeAreaView style={styles.safe}>
      {/* Sub Header */}
      <View style={styles.subHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="m15 18-6-6 6-6"/>
          </Svg>
        </TouchableOpacity>
        <Text style={styles.subTitle}>All Categories</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad}>
        <View style={styles.catGrid}>
          {categories.map((cat) => (
            <TouchableOpacity 
              key={cat.id} 
              style={styles.catItem}
              onPress={() => navigation.navigate('ServiceOptions', { categoryId: cat.id })}
            >
              <View style={[styles.catIconWrap, { backgroundColor: cat.colorLight || '#f1f5f9' }]}>
                {cat.imageUrl ? (
                  <Image source={{ uri: cat.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                ) : (
                  <Text style={{ fontSize: 24 }}>{cat.icon}</Text>
                )}
              </View>
              <Text style={styles.catLabel} numberOfLines={2}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  subTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  pad: {
    padding: 20,
    paddingTop: 16,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 16,
  },
  catItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 8,
  },
  catIconWrap: {
    width: 70,
    height: 70,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  catLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    textAlign: 'center',
  },
});
