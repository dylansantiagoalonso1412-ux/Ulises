import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, StyleSheet, TouchableOpacity } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface Coords {
  latitude: number;
  longitude: number;
}

export default function UbicacionScreen() {
  const [location, setLocation] = useState<Coords | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Permiso de ubicación denegado. Actívalo en la configuración del dispositivo.');
          setLoading(false);
          return;
        }

        const current = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        });
      } catch (error) {
        console.error('Error obteniendo ubicación:', error);
        setErrorMsg('No se pudo obtener la ubicación actual.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const abrirEnGoogleMaps = () => {
    if (!location) return;
    const { latitude, longitude } = location;
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'No se pudo abrir Google Maps');
    });
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#38bdf8" />
        <ThemedText style={styles.loadingText}>Obteniendo tu ubicación actual...</ThemedText>
      </ThemedView>
    );
  }

  if (errorMsg) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText style={styles.errorText}>{errorMsg}</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#e0f2fe', dark: '#0f172a' }}
      headerImage={
        <IconSymbol
          size={260}
          color="#22c55e"
          name="location"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Mi Ubicación</ThemedText>
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        Esta pantalla usa tu ubicación actual y te permite abrirla en Google Maps.
      </ThemedText>

      <ThemedView style={styles.card}>
        <ThemedText style={styles.label}>Latitud</ThemedText>
        <ThemedText style={styles.value}>{location?.latitude.toFixed(6)}</ThemedText>
        <ThemedText style={styles.label}>Longitud</ThemedText>
        <ThemedText style={styles.value}>{location?.longitude.toFixed(6)}</ThemedText>
      </ThemedView>

      <TouchableOpacity style={styles.button} onPress={abrirEnGoogleMaps}>
        <ThemedText style={styles.buttonText}>Abrir en Google Maps</ThemedText>
      </TouchableOpacity>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    bottom: -60,
    left: -20,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    opacity: 0.7,
  },
  value: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#22c55e',
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
