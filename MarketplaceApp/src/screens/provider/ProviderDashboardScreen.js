import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, Switch, TouchableOpacity, Platform, TextInput } from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../../components/theme';
import JobAlertModal from '../../components/JobAlertModal';

export default function ProviderDashboardScreen({ navigation }) {
  const { currentUser, bookings, updateProviderStatus, logout, fetchAvailableBookings, acceptBooking, startBooking } = useApp();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [incomingJob, setIncomingJob] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [otpInputs, setOtpInputs] = useState({});

  useEffect(() => {
    let interval;
    if (currentUser?.isAvailable) {
      interval = setInterval(async () => {
        if (modalVisible || isAccepting) return; // Don't fetch if modal is already open or processing
        const available = await fetchAvailableBookings(currentUser.id);
        if (available && available.length > 0) {
          setIncomingJob(available[0]);
          setModalVisible(true);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [currentUser?.isAvailable, modalVisible, isAccepting]);

  const isAcceptingRef = React.useRef(false);

  const handleAcceptJob = async () => {
    if (isAcceptingRef.current || !incomingJob) return;
    isAcceptingRef.current = true;
    setIsAccepting(true);
    setModalVisible(false);
    
    const result = await acceptBooking(incomingJob.id, currentUser.id);
    if (result.success) {
      alert("Job Accepted! You can now see the user details.");
    } else {
      alert(result.error);
    }
    setIncomingJob(null);
    setIsAccepting(false);
    isAcceptingRef.current = false;
  };

  const handleDeclineJob = () => {
    setModalVisible(false);
    setIncomingJob(null);
    // In a real system, you might want to log the decline or prevent showing this exact job again
  };

  const toggleStatus = async () => {
    setIsUpdating(true);
    const newStatus = !currentUser.isAvailable;
    const result = await updateProviderStatus(currentUser.id, newStatus);
    setIsUpdating(false);
    if (!result.success) {
      alert(result.error);
    }
  };

  const handleStartJob = async (bookingId) => {
    const otp = otpInputs[bookingId];
    if (!otp || otp.length !== 4) {
      alert("Please enter the 4-digit OTP provided by the user.");
      return;
    }
    const result = await startBooking(bookingId, currentUser.id, otp);
    if (result.success) {
      alert("Job Started successfully!");
    } else {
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
      
      {item.status === 'active' && (
        <View style={styles.otpSection}>
          <TextInput
            style={styles.otpInput}
            placeholder="Enter User OTP"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="number-pad"
            maxLength={4}
            value={otpInputs[item.id] || ''}
            onChangeText={(text) => setOtpInputs({...otpInputs, [item.id]: text})}
          />
          <TouchableOpacity 
            style={styles.startBtn}
            onPress={() => handleStartJob(item.id)}
          >
            <Text style={styles.startBtnText}>Start Job</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {item.status === 'in_progress' && (
        <View style={styles.inProgressSection}>
          <Text style={styles.inProgressText}>Job is currently In Progress</Text>
        </View>
      )}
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

      <JobAlertModal 
        visible={modalVisible}
        booking={incomingJob}
        onAccept={handleAcceptJob}
        onDecline={handleDeclineJob}
      />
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
  emptyText: { fontSize: 16, color: COLORS.textSecondary, fontWeight: '500' },
  
  otpSection: { flexDirection: 'row', marginTop: SPACING.md, gap: 10, alignItems: 'center' },
  otpInput: {
    flex: 1, backgroundColor: COLORS.bg, borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md, paddingVertical: 8,
    borderWidth: 1, borderColor: COLORS.border, color: COLORS.textPrimary,
    fontSize: 16, letterSpacing: 2, textAlign: 'center'
  },
  startBtn: { backgroundColor: COLORS.success, paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.sm },
  startBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  
  inProgressSection: { marginTop: SPACING.md, padding: SPACING.sm, backgroundColor: COLORS.primary + '20', borderRadius: RADIUS.sm, alignItems: 'center' },
  inProgressText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 }
});
