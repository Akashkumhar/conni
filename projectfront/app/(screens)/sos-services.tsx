import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, Alert, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { ArrowLeft, Camera, Image as ImageIcon, X } from 'lucide-react-native';

export default function SOSServicesScreen() {
  const router = useRouter();
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isActivating, setIsActivating] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [nearbyHospitals, setNearbyHospitals] = useState<any[]>([]);
  const [showHospitals, setShowHospitals] = useState(false);

  const handleCamera = async () => {
    try {
      let ImagePicker;
      try {
        ImagePicker = require('expo-image-picker');
      } catch (e) {
        Alert.alert('Camera', 'Camera functionality requires expo-image-picker installation');
        setSelectedImage('https://via.placeholder.com/400x300/007AFF/FFFFFF?text=Camera+Photo');
        return;
      }
      if (!ImagePicker?.requestCameraPermissionsAsync) {
        Alert.alert('Camera', 'Camera functionality requires expo-image-picker installation');
        setSelectedImage('https://via.placeholder.com/400x300/007AFF/FFFFFF?text=Camera+Photo');
        return;
      }
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is required to take photos.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.7 });
      if (!result.canceled && result.assets?.length > 0) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Camera Error', 'Failed to access camera. Please try again.');
    }
  };

  const handleGallery = async () => {
    try {
      let ImagePicker;
      try {
        ImagePicker = require('expo-image-picker');
      } catch (e) {
        Alert.alert('Gallery', 'Gallery functionality requires expo-image-picker installation');
        setSelectedImage('https://via.placeholder.com/400x300/34C759/FFFFFF?text=Gallery+Photo');
        return;
      }
      if (!ImagePicker?.requestMediaLibraryPermissionsAsync) {
        Alert.alert('Gallery', 'Gallery functionality requires expo-image-picker installation');
        setSelectedImage('https://via.placeholder.com/400x300/34C759/FFFFFF?text=Gallery+Photo');
        return;
      }
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Gallery permission is required to select photos.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.7 });
      if (!result.canceled && result.assets?.length > 0) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Gallery error', error);
      Alert.alert('Gallery Error', 'Failed to access gallery. Please try again.');
    }
  };

  const handleActivateSOS = async () => {
    if (!selectedService) return;
    setIsActivating(true);
    try {
      Alert.alert(
        'SOS Activated',
        `Emergency ${selectedService} service activated${selectedImage ? ' with photo' : ''}`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to activate SOS service');
    } finally {
      setIsActivating(false);
    }
  };

  const removeImage = () => setSelectedImage(null);

  const getUserLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to find nearby hospitals.');
        return;
      }
      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({ latitude: location.coords.latitude, longitude: location.coords.longitude });
      loadNearbyHospitals(location.coords.latitude, location.coords.longitude);
    } catch (error) {
      console.error('Location Error:', error);
      Alert.alert('Error', 'Failed to get location.');
    }
  };

  const loadNearbyHospitals = (lat: number, lng: number) => {
    const hospitals = [
      { id: '1', name: 'Apollo Hospital', helpline: '1066', latitude: 28.6139, longitude: 77.2090 },
      { id: '2', name: 'Fortis Hospital', helpline: '105711', latitude: 28.5700, longitude: 77.3200 },
      { id: '3', name: 'Max Hospital', helpline: '8860444888', latitude: 28.4595, longitude: 77.0266 },
      { id: '4', name: 'AIIMS Hospital', helpline: '1066', latitude: 28.5672, longitude: 77.2100 },
      { id: '5', name: 'Medanta Hospital', helpline: '1244411441', latitude: 28.4234, longitude: 77.0939 },
    ];
    const hospitalsWithDistance = hospitals.map((h) => ({
      ...h,
      distance: calculateDistance(lat, lng, h.latitude, h.longitude),
    }));
    hospitalsWithDistance.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
    setNearbyHospitals(hospitalsWithDistance);
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
  };

  const callHospital = (helpline: string) => {
    Linking.openURL(`tel:${helpline}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.activateButton} onPress={handleActivateSOS} disabled={!selectedService || isActivating}>
          <Text style={styles.activateButtonText}>{isActivating ? 'Activating...' : 'Activate Emergency'}</Text>
        </TouchableOpacity>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.iconContainer}><ImageIcon size={64} color="#ff4444" /></View>
        <Text style={styles.description}>Choose the type of emergency assistance you need. Our SOS services provide immediate help in critical situations.</Text>

        <TouchableOpacity style={styles.hospitalButton} onPress={() => {
          setShowHospitals(!showHospitals);
          if (!showHospitals && !userLocation) getUserLocation();
        }}>
          <Text style={styles.hospitalButtonText}>{showHospitals ? 'Hide Nearby Hospitals' : 'Find Nearby Hospitals'}</Text>
        </TouchableOpacity>

        {showHospitals && (
          <View style={styles.hospitalsContainer}>
            {nearbyHospitals.length === 0 ? (
              <Text style={styles.noHospitalsText}>Loading nearby hospitals...</Text>
            ) : (
              nearbyHospitals.map((hospital) => (
                <View key={hospital.id} style={styles.hospitalCard}>
                  <Text style={styles.hospitalName}>{hospital.name}</Text>
                  <Text style={styles.hospitalDistance}>{hospital.distance} km away</Text>
                  <Text style={styles.hospitalHelpline}>Helpline: {hospital.helpline}</Text>
                  <TouchableOpacity style={styles.callButton} onPress={() => callHospital(hospital.helpline)}>
                    <Text style={styles.callButtonText}>Call</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        <View style={styles.servicesContainer}>
          <TouchableOpacity style={[styles.serviceCard, selectedService === 'self' && styles.selectedCard]} onPress={() => setSelectedService('self')}>
            <View style={styles.serviceIcon}><ImageIcon size={32} color={selectedService === 'self' ? '#fff' : '#000'} /></View>
            <View style={styles.serviceContent}>
              <Text style={[styles.serviceTitle, selectedService === 'self' && styles.selectedText]}>Self Emergency</Text>
              <Text style={[styles.serviceDescription, selectedService === 'self' && styles.selectedDescription]}>Request emergency assistance for yourself</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.serviceCard, selectedService === 'other' && styles.selectedCard]} onPress={() => setSelectedService('other')}>
            <View style={styles.serviceIcon}><ImageIcon size={32} color={selectedService === 'other' ? '#fff' : '#000'} /></View>
            <View style={styles.serviceContent}>
              <Text style={[styles.serviceTitle, selectedService === 'other' && styles.selectedText]}>Help Others</Text>
              <Text style={[styles.serviceDescription, selectedService === 'other' && styles.selectedDescription]}>Report emergency for someone else</Text>
            </View>
          </TouchableOpacity>
        </View>

        {selectedImage && (
          <View style={styles.imagePreviewContainer}>
            <Text style={styles.imageLabel}>Emergency Photo</Text>
            <View style={styles.imageContainer}>
              <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
              <TouchableOpacity style={styles.removeImageButton} onPress={removeImage}><X size={16} color="#fff" /></TouchableOpacity>
            </View>
          </View>
        )}

        {selectedService && (
          <View style={styles.actionContainer}>
            <TouchableOpacity style={styles.photoButton} onPress={() =>
              Alert.alert('Add Photo', 'Choose how to add emergency photo', [
                { text: 'Camera', onPress: handleCamera },
                { text: 'Gallery', onPress: handleGallery },
                { text: 'Cancel', style: 'cancel' }
              ])
            }>
              <Camera size={20} color="#fff" />
              <Text style={styles.photoButtonText}>{selectedImage ? 'Change Photo' : 'Add Emergency Photo'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.activateButton, isActivating && styles.disabledButton]} onPress={handleActivateSOS} disabled={isActivating}>
              <Text style={styles.activateButtonText}>{isActivating ? 'Activating...' : `Activate ${selectedService === 'self' ? 'Self' : 'Other'} Emergency`}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  content: { flex: 1, padding: 20 },
  iconContainer: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  description: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 40, lineHeight: 24 },
  servicesContainer: { marginBottom: 30 },
  serviceCard: { backgroundColor: '#fff', borderRadius: 12, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 15, borderWidth: 2, borderColor: 'transparent' },
  selectedCard: { backgroundColor: '#000', borderColor: '#000' },
  serviceIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#f0f0f0', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  serviceContent: { flex: 1 },
  serviceTitle: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 5 },
  selectedText: { color: '#fff' },
  serviceDescription: { fontSize: 14, color: '#666', lineHeight: 20 },
  selectedDescription: { color: '#ccc' },
  activateButton: { backgroundColor: '#ff4444', borderRadius: 12, padding: 20, alignItems: 'center', marginTop: 20 },
  activateButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  actionContainer: { gap: 15 },
  photoButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#007AFF', borderRadius: 12, padding: 15 },
  photoButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  imagePreviewContainer: { marginBottom: 20 },
  imageLabel: { fontSize: 16, fontWeight: '600', marginBottom: 10, color: '#000' },
  imageContainer: { position: 'relative' },
  selectedImage: { width: '100%', height: 200, borderRadius: 12 },
  removeImageButton: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 15, padding: 5 },
  disabledButton: { backgroundColor: '#ccc' },
  hospitalButton: { backgroundColor: '#FF6B6B', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
  hospitalButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  hospitalsContainer: { marginBottom: 20 },
  hospitalCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2 },
  hospitalName: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, color: '#333' },
  hospitalDistance: { fontSize: 14, color: '#666', marginBottom: 5 },
  hospitalHelpline: { fontSize: 14, color: '#FF6B6B', fontWeight: '600', marginBottom: 5 },
  callButton: { backgroundColor: '#28a745', padding: 8, borderRadius: 5, alignItems: 'center' },
  callButtonText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  noHospitalsText: { textAlign: 'center', color: '#666', fontSize: 14 },
});
