import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet } from 'react-native';

const API_BASE_URL = Platform.OS === 'ios' ? 'http://192.168.1.29:3000' : 'http://192.168.1.29:3000';

interface Vuelo {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_salida: string;
  fecha_llegada: string;
  estado: string;
}

export default function VuelosRetrasadosScreen() {
  const [vuelos, setVuelos] = useState<Vuelo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarVuelos();
  }, []);

  const cargarVuelos = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/vuelos/retrasados`);
      const data = await response.json();
      setVuelos(data);
    } catch (error) {
      console.error('Error cargando vuelos retrasados:', error);
      Alert.alert('Error', 'No se pudieron cargar los vuelos retrasados');
      setVuelos([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <ThemedText style={styles.loadingText}>Cargando vuelos retrasados...</ThemedText>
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
          name="clock.badge.exclamationmark"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Vuelos Retrasados</ThemedText>
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        Total: {vuelos.length} vuelos con estado retrasado
      </ThemedText>

      <ScrollView style={styles.container}>
        {vuelos.length === 0 ? (
          <ThemedText style={styles.noVuelos}>No hay vuelos retrasados en este momento</ThemedText>
        ) : (
          vuelos.map((vuelo) => (
            <ThemedView key={vuelo.id_vuelo} style={styles.card}>
              <ThemedView style={styles.cardHeader}>
                <IconSymbol name="airplane.circle" size={32} color="#FF3B30" />
                <ThemedView style={styles.cardInfo}>
                  <ThemedText type="defaultSemiBold" style={styles.vueloNumero}>
                    Vuelo {vuelo.numero_vuelo}
                  </ThemedText>
                  <ThemedText style={styles.vueloRuta}>
                    {vuelo.origen} → {vuelo.destino}
                  </ThemedText>
                </ThemedView>
              </ThemedView>
              <ThemedView style={styles.detailsContainer}>
                <ThemedText style={styles.detail}>Salida programada: {vuelo.fecha_salida}</ThemedText>
                <ThemedText style={styles.detail}>Llegada estimada: {vuelo.fecha_llegada}</ThemedText>
                <ThemedText style={[styles.detail, styles.estado]}>Estado: {vuelo.estado}</ThemedText>
              </ThemedView>
            </ThemedView>
          ))
        )}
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
  noVuelos: {
    textAlign: 'center',
    opacity: 0.6,
    fontStyle: 'italic',
    marginVertical: 20,
  },
  card: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardInfo: {
    marginLeft: 12,
    flex: 1,
  },
  vueloNumero: {
    fontSize: 16,
    fontWeight: '600',
  },
  vueloRuta: {
    fontSize: 14,
    opacity: 0.7,
  },
  detailsContainer: {
    marginTop: 8,
    gap: 4,
  },
  detail: {
    fontSize: 13,
    opacity: 0.8,
  },
  estado: {
    color: '#FF3B30',
    fontWeight: '600',
  },
});
