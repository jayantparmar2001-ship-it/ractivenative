import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, ActivityIndicator, Platform, Alert, TextInput, KeyboardAvoidingView
} from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { API_BASE_URL } from '../../config/env';
import { PaymentScreenSkeleton } from '../../components/Skeleton';

export default function PaymentScreen({ route, navigation }) {
  const { bookingId, booking: initialBooking, type, amount } = route.params || {};
  const [booking, setBooking] = useState(initialBooking || null);
  const [processing, setProcessing] = useState(false);
  const { fetchBookingById, addToWallet } = useApp();

  // Payment Method Selection
  const [selectedMethod, setSelectedMethod] = useState('card'); // 'card', 'upi', 'netbanking'

  // Card Form State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState({});

  const isWallet = type === 'wallet';
  const amountToPay = isWallet ? parseFloat(amount) : (booking?.price || 0);

  React.useEffect(() => {
    if (!isWallet && !booking && bookingId) {
      fetchBookingById(bookingId).then(data => {
        if (data) setBooking(data);
      });
    }
  }, [bookingId, isWallet]);

  // Input Formatting Helpers
  const handleCardNumberChange = (text) => {
    const clean = text.replace(/[^0-9]/g, '');
    let formatted = '';
    for (let i = 0; i < clean.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) formatted += ' ';
      formatted += clean[i];
    }
    setCardNumber(formatted);
    setErrors(prev => ({ ...prev, cardNumber: '' }));
  };

  const handleExpiryChange = (text) => {
    const clean = text.replace(/[^0-9]/g, '');
    let formatted = '';
    if (clean.length > 0) {
      formatted += clean.substring(0, 2);
      if (clean.length > 2) {
        formatted += '/' + clean.substring(2, 4);
      }
    }
    setExpiry(formatted);
    setErrors(prev => ({ ...prev, expiry: '' }));
  };

  const handleCvvChange = (text) => {
    const clean = text.replace(/[^0-9]/g, '').substring(0, 3);
    setCvv(clean);
    setErrors(prev => ({ ...prev, cvv: '' }));
  };

  const handlePay = async () => {
    // 1. Card Validation
    if (selectedMethod === 'card') {
      const newErrors = {};
      if (!cardName.trim()) newErrors.cardName = 'Cardholder name is required';
      
      const numClean = cardNumber.replace(/\s/g, '');
      if (numClean.length !== 16) newErrors.cardNumber = 'Requires a valid 16-digit card number';
      
      if (expiry.length !== 5) {
        newErrors.expiry = 'Requires MM/YY';
      } else {
        const [month, year] = expiry.split('/').map(Number);
        if (month < 1 || month > 12) newErrors.expiry = 'Invalid month';
      }
      
      if (cvv.length !== 3) newErrors.cvv = 'Requires 3-digit CVV';

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
    }

    if (Platform.OS !== 'web') {
      Alert.alert("Razorpay payment is currently only supported on Web in this preview.");
      // Fallback for native testing
      setProcessing(true);
      setTimeout(async () => {
        setProcessing(false);
        if (isWallet) {
          await addToWallet(amountToPay);
          Alert.alert("Success", `₹${amountToPay} added to your wallet successfully!`);
          navigation.navigate('GharSevaWallet');
        } else if (booking) {
          navigation.replace('BookingConfirmed', { bookingId: booking.id });
        }
      }, 2000);
      return;
    }

    setProcessing(true);
    try {
      // 1. Create order on backend
      const response = await fetch(`${API_BASE_URL}/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amountToPay })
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
        description: isWallet ? "Wallet Money Addition" : `${booking?.categoryId || 'General'} Service Payment`,
        order_id: orderData.id,
        handler: async function (response) {
          // Payment Success!
          setProcessing(false);
          if (isWallet) {
            await addToWallet(amountToPay);
            Alert.alert("Success", `₹${amountToPay} added to your wallet successfully!`);
            navigation.navigate('GharSevaWallet');
          } else if (booking) {
            navigation.replace('BookingConfirmed', { bookingId: booking.id });
          }
        },
        prefill: {
          name: cardName || "User",
          email: "user@example.com",
          contact: "9999999999"
        },
        theme: {
          color: COLORS.primary
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
        Alert.alert("Payment Failed", response.error.description);
        setProcessing(false);
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      Alert.alert("Payment Error", "Error initiating payment. Please try again.");
      setProcessing(false);
    }
  };

  if (!isWallet && !booking) return <PaymentScreenSkeleton />;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          
          {/* Top Payment Summary Bar */}
          <View style={styles.summaryBanner}>
            <Text style={styles.summaryLabel}>{isWallet ? 'ADD TO WALLET' : 'AMOUNT DUE'}</Text>
            <Text style={styles.summaryAmount}>₹{amountToPay.toFixed(2)}</Text>
            <Text style={styles.summarySub}>{isWallet ? 'GharSeva Wallet Top-Up' : `${booking?.categoryId || 'General'} Home Service`}</Text>
          </View>

          {/* Payment Method Selector Tabs */}
          <View style={styles.methodTabs}>
            <TouchableOpacity 
              style={[styles.tabBtn, selectedMethod === 'card' && styles.tabBtnActive]} 
              onPress={() => setSelectedMethod('card')}
            >
              <Text style={[styles.tabText, selectedMethod === 'card' && styles.tabTextActive]}>💳 Card</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabBtn, selectedMethod === 'upi' && styles.tabBtnActive]} 
              onPress={() => setSelectedMethod('upi')}
            >
              <Text style={[styles.tabText, selectedMethod === 'upi' && styles.tabTextActive]}>📱 UPI</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabBtn, selectedMethod === 'netbanking' && styles.tabBtnActive]} 
              onPress={() => setSelectedMethod('netbanking')}
            >
              <Text style={[styles.tabText, selectedMethod === 'netbanking' && styles.tabTextActive]}>🏛️ Netbanking</Text>
            </TouchableOpacity>
          </View>

          {/* Card Form & 3D Preview */}
          {selectedMethod === 'card' && (
            <View style={styles.cardSection}>
              {/* Premium 3D Card Graphic */}
              <View style={styles.cardPreview}>
                <View style={styles.cardPreviewHeader}>
                  <Text style={styles.cardPreviewLogo}>GharSeva Pay</Text>
                  <Text style={styles.cardPreviewType}>VISA</Text>
                </View>
                
                <Text style={styles.cardPreviewChip}>🪙</Text>
                
                <Text style={styles.cardPreviewNumber}>
                  {cardNumber || '•••• •••• •••• ••••'}
                </Text>
                
                <View style={styles.cardPreviewFooter}>
                  <View>
                    <Text style={styles.cardPreviewMetaLabel}>CARDHOLDER</Text>
                    <Text style={styles.cardPreviewMetaVal}>{cardName.toUpperCase() || 'JOHN DOE'}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.cardPreviewMetaLabel}>EXPIRES</Text>
                    <Text style={styles.cardPreviewMetaVal}>{expiry || 'MM/YY'}</Text>
                  </View>
                </View>
              </View>

              {/* Form Input Fields */}
              <View style={styles.formCard}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Cardholder Name</Text>
                  <TextInput
                    style={[styles.input, errors.cardName && styles.inputError]}
                    value={cardName}
                    onChangeText={(t) => { setCardName(t); setErrors(prev => ({ ...prev, cardName: '' })); }}
                    placeholder="e.g. John Doe"
                    placeholderTextColor={COLORS.textMuted}
                  />
                  {errors.cardName && <Text style={styles.errorText}>{errors.cardName}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Card Number</Text>
                  <TextInput
                    style={[styles.input, errors.cardNumber && styles.inputError]}
                    value={cardNumber}
                    onChangeText={handleCardNumberChange}
                    placeholder="0000 0000 0000 0000"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="numeric"
                    maxLength={19}
                  />
                  {errors.cardNumber && <Text style={styles.errorText}>{errors.cardNumber}</Text>}
                </View>

                <View style={styles.rowInputs}>
                  <View style={[styles.inputGroup, { flex: 1.2 }]}>
                    <Text style={styles.inputLabel}>Expiry Date</Text>
                    <TextInput
                      style={[styles.input, errors.expiry && styles.inputError]}
                      value={expiry}
                      onChangeText={handleExpiryChange}
                      placeholder="MM/YY"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="numeric"
                      maxLength={5}
                    />
                    {errors.expiry && <Text style={styles.errorText}>{errors.expiry}</Text>}
                  </View>
                  
                  <View style={[styles.inputGroup, { flex: 0.8 }]}>
                    <Text style={styles.inputLabel}>CVV</Text>
                    <TextInput
                      style={[styles.input, errors.cvv && styles.inputError]}
                      value={cvv}
                      onChangeText={handleCvvChange}
                      placeholder="•••"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="numeric"
                      secureTextEntry
                      maxLength={3}
                    />
                    {errors.cvv && <Text style={styles.errorText}>{errors.cvv}</Text>}
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* UPI Mock Selector */}
          {selectedMethod === 'upi' && (
            <View style={styles.alternativeCard}>
              <Text style={styles.altTitle}>UPI QR & Apps</Text>
              <Text style={styles.altDesc}>Pay instantly using any UPI app (Google Pay, PhonePe, Paytm, or BHIM).</Text>
              
              <View style={styles.upiGrid}>
                {['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'].map(app => (
                  <View key={app} style={styles.upiItem}>
                    <Text style={styles.upiEmoji}>📱</Text>
                    <Text style={styles.upiLabel}>{app}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Netbanking Mock Selector */}
          {selectedMethod === 'netbanking' && (
            <View style={styles.alternativeCard}>
              <Text style={styles.altTitle}>Select Bank</Text>
              <Text style={styles.altDesc}>Choose your bank to complete the payment transaction securely.</Text>
              
              <View style={styles.bankList}>
                {['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Bank'].map(bank => (
                  <View key={bank} style={styles.bankItem}>
                    <Text style={styles.bankEmoji}>🏛️</Text>
                    <Text style={styles.bankLabel}>{bank}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Pay Securely Button */}
          <TouchableOpacity 
            style={styles.payBtn} 
            onPress={handlePay} 
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.payBtnText}>Pay Securely (₹{amountToPay.toFixed(2)})</Text>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  scrollContainer: { padding: SPACING.md, paddingBottom: 40 },

  // Summary Banner
  summaryBanner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  summaryLabel: { fontSize: 11, fontFamily: 'Outfit_700Bold', color: COLORS.textMuted, letterSpacing: 1 },
  summaryAmount: { fontSize: 38, fontFamily: 'Outfit_800ExtraBold', color: '#1E1F4B', marginVertical: 6 },
  summarySub: { fontSize: 13, fontFamily: 'Outfit_500Medium', color: COLORS.textSecondary },

  // Method Selection Tabs
  methodTabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 4,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabText: {
    fontSize: 13,
    fontFamily: 'Outfit_600SemiBold',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.primary,
  },

  // 3D Visual Card Preview
  cardPreview: {
    backgroundColor: '#1E1F4B',
    borderRadius: 20,
    padding: 24,
    aspectRatio: 1.58, // Standard credit card ratio
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    ...SHADOW.md,
  },
  cardPreviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPreviewLogo: { color: '#ffffff', fontSize: 14, fontFamily: 'Outfit_700Bold', letterSpacing: 0.5 },
  cardPreviewType: { color: '#FFD700', fontSize: 16, fontFamily: 'Outfit_800ExtraBold', italic: true },
  cardPreviewChip: { fontSize: 32, marginVertical: 4 },
  cardPreviewNumber: {
    color: '#ffffff',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 2.5,
    marginVertical: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  cardPreviewFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardPreviewMetaLabel: { color: '#ffffff80', fontSize: 8, fontFamily: 'Outfit_500Medium', letterSpacing: 0.5, marginBottom: 2 },
  cardPreviewMetaVal: { color: '#ffffff', fontSize: 12, fontFamily: 'Outfit_600SemiBold', letterSpacing: 0.5 },

  // Card form card
  cardSection: { marginBottom: SPACING.md },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontFamily: 'Outfit_600SemiBold', color: COLORS.textSecondary, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
    color: '#1E1F4B',
  },
  inputError: { borderColor: COLORS.danger },
  errorText: { color: COLORS.danger, fontSize: 11, fontFamily: 'Outfit_600SemiBold', marginTop: 4 },
  rowInputs: { flexDirection: 'row', gap: 14 },

  // Alternative payment views
  alternativeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  altTitle: { fontSize: 16, fontFamily: 'Outfit_700Bold', color: '#1E1F4B' },
  altDesc: { fontSize: 12, fontFamily: 'Outfit_400Regular', color: COLORS.textSecondary, marginTop: 4, marginBottom: 20, lineHeight: 18 },
  
  upiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  upiItem: {
    width: '48%',
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  upiEmoji: { fontSize: 24, marginBottom: 6 },
  upiLabel: { fontSize: 12, fontFamily: 'Outfit_600SemiBold', color: '#1E1F4B' },

  bankList: { gap: 10 },
  bankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    gap: 14,
  },
  bankEmoji: { fontSize: 20 },
  bankLabel: { fontSize: 13, fontFamily: 'Outfit_600SemiBold', color: '#1E1F4B' },

  // Pay button
  payBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
    ...SHADOW.sm,
  },
  payBtnText: { color: '#ffffff', fontSize: 16, fontFamily: 'Outfit_700Bold' },
});
