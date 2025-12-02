import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet } from 'react-native';

const API_BASE_URL = Platform.OS === 'ios' ? 'http://192.168.1.29:3000' : 'http://192.168.1.29:3000';

interface Aerolinea {
  id_aerolinea: number;
  nombre: string;
  codigo_iata: string;
  pais_origen: string;
  fecha_fundacion: string | null;
}

export default function AerolineasActivasScreen() {
  const [aerolineas, setAerolineas] = useState<Aerolinea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarAerolineas();
  }, []);

  const cargarAerolineas = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/aerolineas/activas`);
      const data = await response.json();
      setAerolineas(data);
    } catch (error) {
      console.error('Error cargando aerolíneas:', error);
      Alert.alert('Error', 'No se pudieron cargar las aerolíneas activas');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <ThemedText style={styles.loadingText}>Cargando aerolíneas activas...</ThemedText>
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
          name="airplane.circle.fill"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Aerolíneas Activas</ThemedText>
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        Total: {aerolineas.length} aerolíneas activas
      </ThemedText>

      <ScrollView style={styles.container}>
        {aerolineas.map((aerolinea) => (
          <ThemedView key={aerolinea.id_aerolinea} style={styles.card}>
            <ThemedView style={styles.cardHeader}>
              <IconSymbol name="airplane" size={32} color="#007AFF" />
              <ThemedView style={styles.cardInfo}>
                <ThemedText type="defaultSemiBold" style={styles.nombre}>
                  {aerolinea.nombre}
                </ThemedText>
                <ThemedText style={styles.codigo}>Código IATA: {aerolinea.codigo_iata}</ThemedText>
              </ThemedView>
            </ThemedView>

            <ThemedView style={styles.detailsContainer}>
              <ThemedView style={styles.detailRow}>
                <IconSymbol name="globe" size={16} color="#666" />
                <ThemedText style={styles.detail}>{aerolinea.pais_origen}</ThemedText>
              </ThemedView>
              {aerolinea.fecha_fundacion && (
                <ThemedView style={styles.detailRow}>
                  <IconSymbol name="calendar" size={16} color="#666" />
                  <ThemedText style={styles.detail}>Fundada: {aerolinea.fecha_fundacion}</ThemedText>
                </ThemedView>
              )}
            </ThemedView>
          </ThemedView>
        ))}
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
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardInfo: {
    marginLeft: 12,
    flex: 1,
  },
  nombre: {
    fontSize: 18,
    fontWeight: '600',
  },
  codigo: {
    fontSize: 12,
    opacity: 0.6,
  },
  detailsContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detail: {
    fontSize: 14,
    opacity: 0.8,
  },
});
