import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet } from 'react-native';

const API_BASE_URL = Platform.OS === 'ios' ? 'http://192.168.1.29:3000' : 'http://192.168.1.29:3000';

interface ConteoConfirmadas {
  total_confirmadas: number;
}

export default function ReservacionesConfirmadasScreen() {
  const [conteo, setConteo] = useState<ConteoConfirmadas | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarConteo();
  }, []);

  const cargarConteo = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/reservaciones/confirmadas`);
      const data = await response.json();
      setConteo(data);
    } catch (error) {
      console.error('Error cargando conteo:', error);
      Alert.alert('Error', 'No se pudo obtener el número de reservaciones confirmadas');
      setConteo(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <ThemedText style={styles.loadingText}>Calculando reservaciones confirmadas...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="checkmark.circle"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Reservaciones Confirmadas</ThemedText>
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        Total de reservaciones con estado "Confirmada" en el sistema
      </ThemedText>

      <ScrollView style={styles.container}>
        <ThemedView style={styles.card}>
          <IconSymbol name="checkmark.seal.fill" size={64} color="#34C759" />
          <ThemedText style={styles.totalText}>
            {conteo?.total_confirmadas ?? 0}
          </ThemedText>
          <ThemedText style={styles.labelText}>Reservaciones confirmadas</ThemedText>
        </ThemedView>
      </ScrollView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 20,
    textAlign: 'center',
  },
  container: {
    flex: 1,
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
  card: {
    backgroundColor: '#f8f9fa',
    margin: 32,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#34C759',
  },
  totalText: {
    fontSize: 48,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    color: '#34C759',
  },
  labelText: {
    fontSize: 16,
    opacity: 0.8,
    textAlign: 'center',
  },
});
