import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { speedAPI } from '../services/api';

interface SpeedData {
  speed: number;
  distance: number;
  timeElapsed: number;
  sessionActive: boolean;
  timestamp: string;
}

interface UseSpeedDetectionProps {
  userId: string;
  enabled: boolean;
  updateInterval?: number;
}

export const useSpeedDetection = ({ 
  userId, 
  enabled, 
  updateInterval = 2000 
}: UseSpeedDetectionProps) => {
  const [currentSpeed, setCurrentSpeed] = useState<number>(0);
  const [speedData, setSpeedData] = useState<SpeedData | null>(null);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [locationPermission, setLocationPermission] = useState<boolean>(false);
  
  const locationSubscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Request location permissions
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      setLocationPermission(granted);
      return granted;
    } catch (error) {
      setError('Failed to request location permission');
      return false;
    }
  };

  // Start speed monitoring
  const startMonitoring = async () => {
    if (!enabled || !userId) return;

    try {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        setError('Location permission required');
        return;
      }

      setIsActive(true);
      setError(null);

      // Configure location settings
      await Location.enableNetworkProviderAsync();

      // Start watching location
      locationSubscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: updateInterval,
          distanceInterval: 5,
        },
        async (locationData) => {
          const { latitude, longitude, accuracy } = locationData.coords;
          
          try {
            const response = await speedAPI.detectSpeed({
              userId,
              latitude,
              longitude,
              timestamp: new Date().toISOString(),
              accuracy: accuracy || undefined,
            });

            setCurrentSpeed(response.speed);
            setSpeedData(response);
          } catch (apiError) {
            console.error('Speed API error:', apiError);
            // Fallback to GPS speed
            if (locationData.coords.speed) {
              const gpsSpeed = locationData.coords.speed * 3.6; // m/s to km/h
              setCurrentSpeed(Math.round(gpsSpeed * 10) / 10);
            }
          }
        }
      );
    } catch (error) {
      setError('Failed to start speed monitoring');
      console.error('Start monitoring error:', error);
    }
  };

  // Stop speed monitoring
  const stopMonitoring = async () => {
    try {
      if (locationSubscriptionRef.current) {
        locationSubscriptionRef.current.remove();
        locationSubscriptionRef.current = null;
      }

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      // Stop backend session
      if (isActive) {
        await speedAPI.stopSession(userId);
      }

      setIsActive(false);
      setCurrentSpeed(0);
      setSpeedData(null);
    } catch (error) {
      console.error('Stop monitoring error:', error);
    }
  };

  // Get current speed from backend
  const getCurrentSpeed = async () => {
    if (!userId) return;

    try {
      const response = await speedAPI.getCurrentSpeed(userId);
      setCurrentSpeed(response.speed);
      return response;
    } catch (error) {
      console.error('Get current speed error:', error);
      return null;
    }
  };

  // Effect to handle enabled state changes
  useEffect(() => {
    if (enabled) {
      startMonitoring();
    } else {
      stopMonitoring();
    }

    return () => {
      stopMonitoring();
    };
  }, [enabled, userId]);

  return {
    currentSpeed,
    speedData,
    isActive,
    error,
    locationPermission,
    startMonitoring,
    stopMonitoring,
    getCurrentSpeed,
  };
};
