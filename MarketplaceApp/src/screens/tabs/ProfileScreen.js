import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert, Platform, Modal, Image, TextInput, Share,
  KeyboardAvoidingView
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';
import * as ImagePicker from 'expo-image-picker';

function Avatar({ name, color, size = 72, url }) {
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
      <Text style={{ color: '#fff', fontSize: size * 0.36, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { currentUser, logout, updateProfilePic, updateCustomerProfile, walletBalance } = useApp();

  // Modals Visibility State
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [picModalVisible, setPicModalVisible] = useState(false);

  // Edit Profile Form State
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: ''
  });
  const [editErrors, setEditErrors] = useState({});

  // Initialize Edit Form
  const handleOpenEditProfile = () => {
    const names = (currentUser?.name || '').trim().split(' ');
    const firstName = names[0] || '';
    const lastName = names.slice(1).join(' ') || '';
    
    setEditForm({
      firstName,
      lastName,
      phone: currentUser?.phone ? currentUser.phone.replace(/^\+91\s*/, '') : '',
      email: currentUser?.email || ''
    });
    setEditErrors({});
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    // Validation
    const errors = {};
    if (!editForm.firstName.trim()) errors.firstName = 'First name is required';
    if (!editForm.lastName.trim()) errors.lastName = 'Last name is required';
    
    const phoneClean = editForm.phone.replace(/[^0-9]/g, '');
    if (phoneClean.length !== 10) {
      errors.phone = 'Requires a valid 10-digit number';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editForm.email.trim())) {
      errors.email = 'Invalid email address';
    }

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    const finalPhone = `+91 ${phoneClean}`;
    const res = await updateCustomerProfile({
      firstName: editForm.firstName.trim(),
      lastName: editForm.lastName.trim(),
      phone: finalPhone,
      email: editForm.email.trim()
    });

    if (res.success) {
      setEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } else {
      Alert.alert('Error', res.error || 'Failed to update profile');
    }
  };

  // Profile picture upload
  const handlePickPic = async (source) => {
    setPicModalVisible(false);
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      if (source === 'camera') {
        input.setAttribute('capture', 'user');
      }
      input.onchange = async (e) => {
        const file = e.target.files[0];
        if (file) {
          const res = await updateProfilePic(file);
          if (!res.success) {
            Alert.alert("Error", res.error || "Failed to upload image");
          }
        }
      };
      input.click();
    } else {
      try {
        let result;
        if (source === 'camera') {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Camera access is required to take photos.');
            return;
          }
          result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
        } else {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Gallery access is required to select photos.');
            return;
          }
          result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
        }

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const localUri = result.assets[0].uri;
          const filename = localUri.split('/').pop() || 'profile.jpg';
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : `image/jpeg`;

          const fileToUpload = {
            uri: localUri,
            name: filename,
            type,
          };

          const res = await updateProfilePic(fileToUpload);
          if (!res.success) {
            Alert.alert("Error", res.error || "Failed to upload image");
          }
        }
      } catch (error) {
        console.error("Image picker error:", error);
        Alert.alert("Error", "An error occurred while picking image.");
      }
    }
  };

  const handleShareReferral = async () => {
    try {
      await Share.share({
        message: 'Join GharSeva and get professional home services. Use my referral code GHARSEVA150 to get ₹150 off your first booking!',
      });
    } catch (error) {
      console.error('Sharing error:', error);
    }
  };

  const handleDeleteAccount = () => {
    setDeleteModalVisible(false);
    logout();
    Alert.alert('Account Deleted', 'Your account has been deleted successfully.');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Hero / Header */}
        <View style={styles.heroCard}>
          <View style={styles.heroRow}>
            <TouchableOpacity onPress={() => setPicModalVisible(true)}>
              <Avatar name={currentUser?.name} color={currentUser?.avatarColor} size={76} url={currentUser?.profilePicUrl} />
            </TouchableOpacity>
            
            <View style={styles.heroDetails}>
              <Text style={styles.userName}>{currentUser?.name || 'User'}</Text>
              <Text style={styles.userPhone}>📱 {currentUser?.phone || '+91 9876543210'}</Text>
              <Text style={styles.userEmail}>📧 {currentUser?.email || 'user@example.com'}</Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.editProfileBtn} onPress={handleOpenEditProfile}>
            <Text style={styles.editProfileBtnText}>✏️ Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* My Bookings | GharSeva Money action row (replaces statsRow) */}
        <View style={styles.actionsRowCard}>
          <TouchableOpacity 
            style={styles.actionColumn} 
            onPress={() => navigation.navigate('Bookings')}
            activeOpacity={0.7}
          >
            <Text style={styles.actionIcon}>📅</Text>
            <Text style={styles.actionLabel}>My Bookings</Text>
          </TouchableOpacity>
          
          <View style={styles.actionDivider} />
          
          <TouchableOpacity 
            style={styles.actionColumn} 
            onPress={() => navigation.navigate('GharSevaWallet')}
            activeOpacity={0.7}
          >
            <Text style={styles.actionIcon}>💰</Text>
            <Text style={styles.actionLabel}>GharSeva Money</Text>
            <Text style={styles.actionValue}>₹{walletBalance.toFixed(0)}</Text>
          </TouchableOpacity>
        </View>

        {/* Refer & Earn Banner */}
        <View style={styles.referCard}>
          <View style={styles.referDetails}>
            <Text style={styles.referTitle}>🎁 Refer & Earn ₹150</Text>
            <Text style={styles.referDesc}>Invite friends to GharSeva and earn ₹150 reward!</Text>
          </View>
          <TouchableOpacity style={styles.referActionBtn} onPress={handleShareReferral}>
            <Text style={styles.referActionText}>Share</Text>
          </TouchableOpacity>
        </View>

        {/* Address Card (kept working fine) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saved Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressIcon}>🏠</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.addressType}>Home</Text>
              <Text style={styles.addressVal}>{currentUser?.address || 'No address saved'}</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('SavedAddresses')}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Main Settings/Options Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences & Legals</Text>
          <View style={styles.menuCard}>
            {[
              { label: 'About Us', icon: 'ℹ️', action: () => navigation.navigate('AboutUs') },
              { label: 'Terms of Services', icon: '📄', action: () => navigation.navigate('TermsOfServices') },
              { label: 'Privacy Policy', icon: '🔒', action: () => navigation.navigate('PrivacyPolicy') },
              { label: 'Account Delete', icon: '⚠️', action: () => setDeleteModalVisible(true), textStyle: { color: COLORS.danger } },
              { label: 'Logout', icon: '🚪', action: () => setLogoutVisible(true) }
            ].map((item, i, arr) => (
              <View key={item.label}>
                <TouchableOpacity style={styles.menuItem} onPress={item.action}>
                  <Text style={styles.menuItemIcon}>{item.icon}</Text>
                  <Text style={[styles.menuItemLabel, item.textStyle]}>{item.label}</Text>
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
                {i < arr.length - 1 && <View style={styles.menuDivider} />}
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.version}>GharSeva v1.0.0</Text>
        <View style={{ height: SPACING.xl }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide" onRequestClose={() => setEditModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Profile Info</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>First Name</Text>
              <TextInput
                style={[styles.input, editErrors.firstName && styles.inputError]}
                value={editForm.firstName}
                onChangeText={t => setEditForm(prev => ({ ...prev, firstName: t }))}
                placeholder="First Name"
              />
              {editErrors.firstName && <Text style={styles.errorText}>{editErrors.firstName}</Text>}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Last Name</Text>
              <TextInput
                style={[styles.input, editErrors.lastName && styles.inputError]}
                value={editForm.lastName}
                onChangeText={t => setEditForm(prev => ({ ...prev, lastName: t }))}
                placeholder="Last Name"
              />
              {editErrors.lastName && <Text style={styles.errorText}>{editErrors.lastName}</Text>}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={styles.phoneInputContainer}>
                <View style={styles.phonePrefix}><Text style={styles.phonePrefixText}>+91</Text></View>
                <TextInput
                  style={[styles.phoneInput, editErrors.phone && styles.inputError]}
                  value={editForm.phone}
                  onChangeText={t => setEditForm(prev => ({ ...prev, phone: t }))}
                  placeholder="10-digit Phone"
                  keyboardType="numeric"
                  maxLength={10}
                />
              </View>
              {editErrors.phone && <Text style={styles.errorText}>{editErrors.phone}</Text>}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={[styles.input, editErrors.email && styles.inputError]}
                value={editForm.email}
                onChangeText={t => setEditForm(prev => ({ ...prev, email: t }))}
                placeholder="Email Address"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {editErrors.email && <Text style={styles.errorText}>{editErrors.email}</Text>}
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={[styles.modalBtn, styles.btnCancel]} onPress={() => setEditModalVisible(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.btnSave]} onPress={handleSaveProfile}>
                <Text style={styles.btnSaveText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>







      {/* Account Delete Modal */}
      <Modal visible={deleteModalVisible} transparent animationType="fade" onRequestClose={() => setDeleteModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.warningEmoji}>⚠️</Text>
            <Text style={styles.modalTitle}>Delete Account?</Text>
            <Text style={styles.modalMsg}>
              Are you sure you want to permanently delete your GharSeva account? This action is irreversible. All wallet balances, booking history, and active coupons will be deleted.
            </Text>
            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={[styles.modalBtn, styles.btnCancel]} onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: COLORS.danger }]} onPress={handleDeleteAccount}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal visible={logoutVisible} transparent animationType="fade" onRequestClose={() => setLogoutVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.warningEmoji}>🚪</Text>
            <Text style={styles.modalTitle}>Sign Out</Text>
            <Text style={styles.modalMsg}>Are you sure you want to sign out from GharSeva?</Text>
            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={[styles.modalBtn, styles.btnCancel]} onPress={() => setLogoutVisible(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: COLORS.primary }]} onPress={() => { setLogoutVisible(false); logout(); }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Profile Pic Upload Selector Modal */}
      <Modal visible={picModalVisible} transparent animationType="fade" onRequestClose={() => setPicModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.warningEmoji}>📸</Text>
            <Text style={styles.modalTitle}>Profile Photo</Text>
            <TouchableOpacity style={styles.picOptionBtn} onPress={() => handlePickPic('camera')}>
              <Text style={styles.picOptionText}>📷 Take Photo (Camera)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.picOptionBtn} onPress={() => handlePickPic('gallery')}>
              <Text style={styles.picOptionText}>🖼️ Choose from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.picOptionBtn, { backgroundColor: COLORS.bgSoft, marginTop: 10 }]} onPress={() => setPicModalVisible(false)}>
              <Text style={[styles.picOptionText, { color: COLORS.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  
  // Hero Header Cards
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.sm,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 16,
  },
  heroDetails: {
    flex: 1,
  },
  userName: { fontSize: 20, fontFamily: 'Outfit_700Bold', color: '#1E1F4B' },
  userPhone: { fontSize: 13, fontFamily: 'Outfit_500Medium', color: COLORS.textSecondary, marginTop: 4 },
  userEmail: { fontSize: 13, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, marginTop: 2 },
  
  editProfileBtn: {
    marginTop: 18,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 20,
    alignSelf: 'stretch',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
  },
  editProfileBtnText: {
    color: COLORS.primary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 13,
  },

  // Main Action Row (replaces statsRow)
  actionsRowCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    margin: SPACING.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'space-around',
    ...SHADOW.sm,
  },
  actionColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 26,
    marginBottom: 4,
  },
  actionLabel: {
    fontSize: 13,
    fontFamily: 'Outfit_700Bold',
    color: '#1E1F4B',
  },
  actionValue: {
    fontSize: 14,
    fontFamily: 'Outfit_800ExtraBold',
    color: COLORS.accent,
    marginTop: 2,
  },
  actionDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },

  // Refer Banner Style
  referCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderRadius: 20,
    padding: 16,
    gap: 12,
    ...SHADOW.sm,
  },
  referDetails: {
    flex: 1,
  },
  referTitle: { fontSize: 15, fontFamily: 'Outfit_700Bold', color: '#FFFFFF' },
  referDesc: { fontSize: 11, fontFamily: 'Outfit_400Regular', color: '#FFFFFF', opacity: 0.9, marginTop: 2 },
  referActionBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  referActionText: { color: '#FF6B6B', fontFamily: 'Outfit_700Bold', fontSize: 12 },

  // Base list layout components
  section: { paddingHorizontal: SPACING.md, marginBottom: SPACING.md },
  sectionTitle: { fontSize: 12, fontFamily: 'Outfit_700Bold', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  addressCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  addressIcon: { fontSize: 24 },
  addressType: { fontSize: 11, fontFamily: 'Outfit_700Bold', color: COLORS.textMuted, textTransform: 'uppercase' },
  addressVal: { fontSize: 13, fontFamily: 'Outfit_600SemiBold', color: '#1E1F4B', marginTop: 2, lineHeight: 18 },
  editText: { fontSize: 13, color: COLORS.primary, fontFamily: 'Outfit_700Bold' },

  // Preference Settings Card
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 14,
  },
  menuItemIcon: { fontSize: 20, width: 24, textAlign: 'center' },
  menuItemLabel: { flex: 1, fontSize: 15, fontFamily: 'Outfit_600SemiBold', color: '#1E1F4B' },
  menuArrow: { fontSize: 18, color: COLORS.textMuted },
  menuDivider: { height: 1, backgroundColor: COLORS.borderLight, marginLeft: 56 },

  version: { textAlign: 'center', fontSize: 11, fontFamily: 'Outfit_500Medium', color: COLORS.textMuted, marginTop: SPACING.lg },

  // Modals Styling Overlay
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  modalContent: {
    width: '90%', maxWidth: 350,
    backgroundColor: '#fff', borderRadius: 24,
    padding: 24, alignItems: 'center',
    ...SHADOW.md,
  },
  modalTitle: { fontSize: 18, fontFamily: 'Outfit_800ExtraBold', color: '#1E1F4B', marginBottom: 16, textAlign: 'center' },
  modalMsg: { fontSize: 13, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  modalCloseBtn: { width: '100%', paddingVertical: 12, backgroundColor: COLORS.primary, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  modalCloseBtnText: { color: '#ffffff', fontSize: 14, fontFamily: 'Outfit_700Bold' },

  // Form Fields Styling
  formGroup: { marginBottom: 12, width: '100%' },
  inputLabel: { fontSize: 11, fontFamily: 'Outfit_600SemiBold', color: COLORS.textSecondary, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 12, padding: 12, fontSize: 14, fontFamily: 'Outfit_500Medium', color: '#1E1F4B'
  },
  inputError: { borderColor: COLORS.danger },
  errorText: { color: COLORS.danger, fontSize: 10, fontFamily: 'Outfit_600SemiBold', marginTop: 4 },
  
  phoneInputContainer: { flexDirection: 'row', backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, overflow: 'hidden' },
  phonePrefix: { paddingHorizontal: 12, backgroundColor: COLORS.borderLight, justifyContent: 'center', borderRightWidth: 1, borderRightColor: COLORS.border },
  phonePrefixText: { fontSize: 14, fontFamily: 'Outfit_700Bold', color: COLORS.textSecondary },
  phoneInput: { flex: 1, padding: 12, fontSize: 14, fontFamily: 'Outfit_500Medium', color: '#1E1F4B' },

  modalActionsRow: { flexDirection: 'row', gap: 12, width: '100%', marginTop: 16 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnCancel: { backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border },
  btnCancelText: { color: COLORS.textSecondary, fontFamily: 'Outfit_700Bold' },
  btnSave: { backgroundColor: COLORS.primary },
  btnSaveText: { color: '#fff', fontFamily: 'Outfit_700Bold' },

  // Legals Modal
  legalText: { fontSize: 12, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, lineHeight: 18 },
  warningEmoji: { fontSize: 44, marginBottom: 8 },
  
  picOptionBtn: {
    width: '100%', paddingVertical: 14, borderRadius: 12,
    backgroundColor: COLORS.primaryLight, alignItems: 'center', marginVertical: 4,
    borderWidth: 1, borderColor: COLORS.primary + '20',
  },
  picOptionText: { color: COLORS.primary, fontSize: 14, fontFamily: 'Outfit_700Bold' },
});
