import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  Vibration,
  Platform,
  ScrollView,   // <-- Added for scroll
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Phone } from 'lucide-react-native';
import * as Location from 'expo-location';

export default function CallDetectionScreen() {
  const [rideEnabled, setRideEnabled] = useState(false);
  const [monitoringMode, setMonitoringMode] = useState<'soft' | 'strict'>('soft');
  const [callDuration, setCallDuration] = useState(0);
  const [isCallActive, setIsCallActive] = useState(false);
  const [notificationInterval, setNotificationInterval] = useState<ReturnType<typeof setInterval> | null>(null);
  const [currentSpeed, setCurrentSpeed] = useState<number>(0);
  const [isSpeedMonitoring, setIsSpeedMonitoring] = useState<boolean>(false);
  const speedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startMonitoring = () => {
    setIsCallActive(true);
    setCallDuration(0);
    
    const interval = setInterval(() => {
      setCallDuration((prev: number) => {
        const newDuration = prev + 1;
        if (newDuration === 5) {
          triggerNotification();
        } else if (newDuration > 5 && (newDuration - 5) % 10 === 0) {
          triggerRepeatedNotification();
        }
        return newDuration;
      });
    }, 1000);
    setNotificationInterval(interval);
  };

  const stopMonitoring = () => {
    setIsCallActive(false);
    setCallDuration(0);
    if (notificationInterval) {
      clearInterval(notificationInterval);
      setNotificationInterval(null);
    }
    stopSpeedMonitoring();
  };

  const startSpeedMonitoring = async () => {
    if (isSpeedMonitoring) return;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Location permission is needed to detect your speed.');
        return;
      }
      setIsSpeedMonitoring(true);
      speedIntervalRef.current = setInterval(async () => {
        try {
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });
          const speedKmh = location.coords.speed ? (location.coords.speed * 3.6).toFixed(1) : '0.0';
          setCurrentSpeed(parseFloat(speedKmh));
        } catch (error) {
          console.error('Error getting location:', error);
          setCurrentSpeed(0);
        }
      }, 2000);
    } catch (error) {
      console.error('Error starting speed monitoring:', error);
      Alert.alert('Error', 'Could not start speed monitoring. Please check your location settings.');
    }
  };

  const stopSpeedMonitoring = () => {
    if (speedIntervalRef.current) {
      clearInterval(speedIntervalRef.current);
      speedIntervalRef.current = null;
    }
    setIsSpeedMonitoring(false);
    setCurrentSpeed(0);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const playDeviceNotification = () => {
    Vibration.vibrate(50);
  };

  const triggerNotification = () => {
    const message = `Call has exceeded 20 seconds during your ride. ${monitoringMode === 'strict' ? 'strict mode active - vibration enabled.' : ''}`;
    Alert.alert(
      'Ride Safety Alert',
      message,
      [
        { text: 'Dismiss', style: 'default' },
        { text: 'End Call', style: 'destructive', onPress: stopMonitoring }
      ],
      { cancelable: false }
    );
    if (monitoringMode === 'strict') {
      Vibration.vibrate(3000);
    } else {
      playDeviceNotification();
    }
  };

  const triggerRepeatedNotification = () => {
    const message = `Call still ongoing - ${Math.floor(callDuration / 60)}:${(callDuration % 60).toString().padStart(2, '0')} minutes. Consider ending the call for safety.`;
    Alert.alert(
      'Ride Safety Alert',
      message,
      [
        { text: 'Dismiss', style: 'default' },
        { text: 'End Call', style: 'destructive', onPress: stopMonitoring }
      ],
      { cancelable: false }
    );
    if (monitoringMode === 'strict') {
      Vibration.vibrate(3000);
    } else {
      playDeviceNotification();
    }
  };

  useEffect(() => {
    return () => {
      if (notificationInterval) {
        clearInterval(notificationInterval);
      }
    };
  }, [notificationInterval]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Call Detection</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Scrollable Content */}
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconContainer}>
          <Phone size={64} color="#000" />
        </View>

        <Text style={styles.description}>
          Enable call detection to monitor and analyze your ride calls for safety and quality purposes.
        </Text>

        <View style={styles.optionCard}>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Ride Monitoring</Text>
            <Text style={styles.optionDescription}>
              Monitor calls during your rides for enhanced safety
            </Text>
          </View>
          <Switch
            value={rideEnabled}
            onValueChange={(enabled) => {
              setRideEnabled(enabled);
              if (enabled) {
                startSpeedMonitoring();
              } else {
                stopMonitoring();
                stopSpeedMonitoring();
              }
            }}
            trackColor={{ false: '#e0e0e0', true: '#000' }}
            thumbColor="#fff"
          />
        </View>

        {rideEnabled && (
          <>
            <View style={styles.modesContainer}>
              <Text style={styles.modesTitle}>Monitoring Mode</Text>
              <View style={styles.modeButtons}>
                <TouchableOpacity 
                  style={[styles.modeButton, monitoringMode === 'soft' && styles.modeButtonActive]}
                  onPress={() => setMonitoringMode('soft')}
                >
                  <Text style={[styles.modeButtonText, monitoringMode === 'soft' && styles.modeButtonTextActive]}>
                    Soft Mode
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modeButton, monitoringMode === 'strict' && styles.modeButtonActive]}
                  onPress={() => setMonitoringMode('strict')}
                >
                  <Text style={[styles.modeButtonText, monitoringMode === 'strict' && styles.modeButtonTextActive]}>
                    strict Mode
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.modeDescription}>
                {monitoringMode === 'soft' 
                  ? 'You\'ll receive notifications when calls exceed 20 seconds in background'
                  : 'You\'ll receive notifications + vibration when calls exceed 20 seconds, repeated every 10 seconds'}
              </Text>
            </View>

            <View style={styles.statusCard}>
              <Text style={styles.statusTitle}>Call Detection Active</Text>
              <Text style={styles.statusDescription}>
                Monitoring: {monitoringMode === 'soft' ? 'Soft Mode' : 'Strict Mode'}
              </Text>
              <View style={styles.speedSection}>
                <Text style={styles.speedLabel}>Current Speed</Text>
                <Text style={styles.speedValue}>{currentSpeed}</Text>
                <Text style={styles.speedUnit}>km/h</Text>
              </View>
              {isCallActive && (
                <Text style={styles.callDurationText}>
                  Current call: {Math.floor(callDuration / 60)}:{(callDuration % 60).toString().padStart(2, '0')}
                </Text>
              )}
            </View>

            <View style={styles.demoControls}>
              <TouchableOpacity
                style={[styles.demoButton, isCallActive && styles.demoButtonActive]}
                onPress={isCallActive ? stopMonitoring : startMonitoring}
              >
                <Phone size={20} color={isCallActive ? '#fff' : '#000'} style={{ marginRight: 8 }} />
                <Text style={[styles.demoButtonText, isCallActive && styles.demoButtonTextActive]}>
                  {isCallActive ? 'End Demo Call' : 'Start Demo Call'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e0e0e0',
  },
  title: { fontSize: 20, fontWeight: '600', color: '#000' },
  content: { padding: 20, alignItems: 'center' },
  iconContainer: {
    width: 120, height: 120, borderRadius: 60, backgroundColor: '#f0f0f0',
    alignItems: 'center', justifyContent: 'center', marginBottom: 30,
  },
  description: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 40, lineHeight: 24 },
  optionCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 20,
    flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: 20,
  },
  optionContent: { flex: 1, marginRight: 15 },
  optionTitle: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 5 },
  optionDescription: { fontSize: 14, color: '#666', lineHeight: 20 },
  statusCard: {
    backgroundColor: '#000', borderRadius: 12, padding: 20,
    width: '100%', alignItems: 'center',
  },
  statusTitle: { fontSize: 18, fontWeight: '600', color: '#fff', marginBottom: 8 },
  statusDescription: { fontSize: 14, color: '#ccc', textAlign: 'center', lineHeight: 20 },
  modesContainer: {
    backgroundColor: '#fff', borderRadius: 12, padding: 20,
    width: '100%', marginBottom: 20,
  },
  modesTitle: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 15 },
  modeButtons: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  modeButton: {
    flex: 1, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8,
    backgroundColor: '#f0f0f0', alignItems: 'center',
  },
  modeButtonActive: { backgroundColor: '#000' },
  modeButtonText: { fontSize: 14, color: '#666', fontWeight: '500' },
  modeButtonTextActive: { color: '#fff' },
  modeDescription: { fontSize: 14, color: '#666', lineHeight: 20 },
  callDurationText: { fontSize: 16, color: '#fff', marginTop: 8, fontWeight: '600' },
  demoControls: { marginTop: 30, alignItems: 'center' },
  demoButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', paddingHorizontal: 30, paddingVertical: 15,
    borderRadius: 25, elevation: 3, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4,
    minWidth: 180,
  },
  demoButtonActive: { backgroundColor: '#ff4444' },
  demoButtonText: { fontSize: 16, fontWeight: '600', color: '#000' },
  demoButtonTextActive: { color: '#fff' },
  speedSection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 15, marginBottom: 10 },
  speedLabel: { fontSize: 14, color: '#ccc', marginRight: 8 },
  speedValue: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  speedUnit: { fontSize: 14, color: '#ccc', marginLeft: 4 },
});
