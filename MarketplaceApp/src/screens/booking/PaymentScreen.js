import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { API_BASE_URL } from '../../config/env';

export default function PaymentScreen({ route, navigation }) {
  const { bookingId, booking: initialBooking } = route.params || {};
  const [booking, setBooking] = useState(initialBooking || null);
  const [processing, setProcessing] = useState(false);
  const { fetchBookingById } = useApp();

  React.useEffect(() => {
    if (!booking && bookingId) {
      fetchBookingById(bookingId).then(data => {
        if (data) setBooking(data);
      });
    }
  }, [bookingId]);

  const handlePay = async () => {
    if (Platform.OS !== 'web') {
      alert("Razorpay payment is currently only supported on Web in this preview.");
      // Fallback for native testing
      setProcessing(true);
      setTimeout(() => {
        setProcessing(false);
        navigation.replace('BookingConfirmed', { bookingId: booking.id });
      }, 2000);
      return;
    }

    setProcessing(true);
    try {
      // 1. Create order on backend
      const response = await fetch(`${API_BASE_URL}/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: booking.price })
      });
      
      const orderData = await response.json();
      if (!response.ok || !orderData.id) throw new Error("Failed to create order");

      // 2. Load Razorpay script dynamically
      const loadScript = () => new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });

      const res = await loadScript();
      if (!res) throw new Error("Razorpay SDK failed to load");

      // 3. Open Razorpay Checkout
      const options = {
        key: "rzp_test_T13a3hAlG4BHrD", // Matching backend Test Key
        amount: orderData.amount,
        currency: orderData.currency,
        name: "GharSeva",
        description: `${booking.categoryId || 'General'} Service Payment`,
        order_id: orderData.id,
        handler: function (response) {
          // Payment Success!
          setProcessing(false);
          navigation.replace('BookingConfirmed', { bookingId: booking.id });
        },
        prefill: {
          name: "User",
          email: "user@example.com",
          contact: "9999999999"
        },
        theme: {
          color: COLORS.primary
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
        alert("Payment Failed: " + response.error.description);
        setProcessing(false);
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Error initiating payment. Please try again.");
      setProcessing(false);
    }
  };

  if (!booking) return <SafeAreaView style={styles.safe}><ActivityIndicator style={{marginTop: 50}} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Payment Details</Text>
        <Text style={styles.subtitle}>
          {booking.status === 'searching' || booking.status === 'upcoming' 
            ? 'Complete payment to confirm your booking!' 
            : 'A professional has accepted your request!'}
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Amount Due</Text>
          <Text style={styles.amount}>₹{booking.price || '0'}</Text>
          <Text style={styles.serviceName}>{booking.categoryId || 'General'} Service</Text>
        </View>

        <TouchableOpacity 
          style={styles.payBtn} 
          onPress={handlePay} 
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payBtnText}>Pay Securely</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, padding: SPACING.xl, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.xl, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.bgSoft, padding: SPACING.xl, borderRadius: RADIUS.lg,
    alignItems: 'center', marginBottom: SPACING.xl, borderWidth: 1, borderColor: COLORS.border
  },
  label: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 8 },
  amount: { fontSize: 36, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 8 },
  serviceName: { fontSize: 14, color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase' },
  payBtn: {
    backgroundColor: COLORS.primary, padding: 16, borderRadius: RADIUS.md, alignItems: 'center'
  },
  payBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' }
});
