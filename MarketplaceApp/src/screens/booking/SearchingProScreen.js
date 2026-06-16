import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Animated, Easing, Alert, Platform } from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING } from '../../components/theme';
import { API_BASE_URL } from '../../config/env';

export default function SearchingProScreen({ route, navigation }) {
  const { bookingId } = route.params;
  const { fetchBookingById } = useApp();
  
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    let isCancelled = false;

    // Polling logic
    const interval = setInterval(async () => {
      if (isCancelled) return;
      const booking = await fetchBookingById(bookingId);
      if (booking && booking.status !== 'SEARCHING') {
        isCancelled = true;
        clearInterval(interval);
        // The booking was accepted! Navigate to Payment screen (using the same price)
        navigation.replace('PaymentScreen', { bookingId: booking.id });
      }
    }, 3000);

    // Timeout after 30 seconds
    const timeout = setTimeout(async () => {
      if (isCancelled) return;
      isCancelled = true;
      clearInterval(interval);
      try {
        await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, { method: 'PATCH' });
      } catch (err) {} // Ignore error if cancel fails
      
      if (Platform.OS === 'web') {
        window.alert("No professional is active right now. Please try scheduling for later.");
        window.location.href = '/';
      } else {
        Alert.alert("Timeout", "No professional is active right now. Please try scheduling for later.");
        navigation.reset({ index: 0, routes: [{ name: 'MainTabs', params: { screen: 'Home' } }] });
      }
    }, 30000);

    return () => {
      isCancelled = true;
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [bookingId]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Animated.View style={[styles.pulseCircle, {
          transform: [{
            scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] })
          }],
          opacity: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] })
        }]} />
        
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔍</Text>
        </View>

        <Text style={styles.title}>Finding a Professional</Text>
        <Text style={styles.subtitle}>Broadcasting your request to verified pros nearby. Please wait...</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  pulseCircle: {
    position: 'absolute',
    width: 150, height: 150, borderRadius: 75,
    backgroundColor: COLORS.primary,
  },
  iconContainer: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.xl, zIndex: 10,
    borderWidth: 4, borderColor: '#fff',
  },
  icon: { fontSize: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
});
