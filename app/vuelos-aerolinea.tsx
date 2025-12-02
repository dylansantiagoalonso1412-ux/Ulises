import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

const API_BASE_URL = Platform.OS === 'ios' ? 'http://192.168.1.29:3000' : 'http://192.168.1.29:3000';

interface Aerolinea {
  id_aerolinea: number;
  nombre: string;
  codigo_iata: string;
}

interface Vuelo {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_salida: string;
  fecha_llegada: string;
  estado: string;
  capacidad_asientos: number;
  precio_base: number;
}

export default function VuelosAerolineaScreen() {
  const [aerolineas, setAerolineas] = useState<Aerolinea[]>([]);
  const [vuelos, setVuelos] = useState<Vuelo[]>([]);
  const [selectedAerolinea, setSelectedAerolinea] = useState<Aerolinea | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingVuelos, setLoadingVuelos] = useState(false);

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
      Alert.alert('Error', 'No se pudieron cargar las aerolíneas');
    } finally {
      setLoading(false);
    }
  };

  const cargarVuelosAerolinea = async (aerolinea: Aerolinea) => {
    try {
      setLoadingVuelos(true);
      setSelectedAerolinea(aerolinea);
      const response = await fetch(`${API_BASE_URL}/aerolineas/${aerolinea.id_aerolinea}/vuelos`);
      const data = await response.json();
      setVuelos(data);
    } catch (error) {
      console.error('Error cargando vuelos:', error);
      Alert.alert('Error', 'No se pudieron cargar los vuelos de esta aerolínea');
      setVuelos([]);
    } finally {
      setLoadingVuelos(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <ThemedText style={styles.loadingText}>Cargando aerolíneas...</ThemedText>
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
          name="airplane.departure"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Vuelos por Aerolínea</ThemedText>
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        Selecciona una aerolínea para ver sus vuelos registrados
      </ThemedText>

      <ScrollView style={styles.container}>
        <ThemedText style={styles.sectionTitle}>Aerolíneas</ThemedText>
        {aerolineas.map((aerolinea) => (
          <TouchableOpacity
            key={aerolinea.id_aerolinea}
            style={[
              styles.aerolineaCard,
              selectedAerolinea?.id_aerolinea === aerolinea.id_aerolinea && styles.selectedCard,
            ]}
            onPress={() => cargarVuelosAerolinea(aerolinea)}
          >
            <ThemedView style={styles.aerolineaRow}>
              <IconSymbol name="airplane" size={28} color="#007AFF" />
              <ThemedView style={styles.aerolineaInfo}>
                <ThemedText type="defaultSemiBold" style={styles.aerolineaNombre}>
                  {aerolinea.nombre}
                </ThemedText>
                <ThemedText style={styles.aerolineaCodigo}>{aerolinea.codigo_iata}</ThemedText>
              </ThemedView>
              <ThemedText style={styles.arrow}>→</ThemedText>
            </ThemedView>
          </TouchableOpacity>
        ))}

        {loadingVuelos && (
          <ThemedView style={styles.loadingVuelos}>
            <ActivityIndicator size="small" color="#007AFF" />
            <ThemedText style={styles.loadingText}>Cargando vuelos...</ThemedText>
          </ThemedView>
        )}

        {selectedAerolinea && !loadingVuelos && (
          <ThemedView style={styles.vuelosSection}>
            <ThemedText style={styles.sectionTitle}>
              Vuelos de {selectedAerolinea.nombre} ({vuelos.length})
            </ThemedText>
            {vuelos.length === 0 ? (
              <ThemedText style={styles.noVuelos}>No hay vuelos registrados para esta aerolínea</ThemedText>
            ) : (
              vuelos.map((vuelo) => (
                <ThemedView key={vuelo.id_vuelo} style={styles.vueloCard}>
                  <ThemedView style={styles.vueloHeader}>
                    <IconSymbol name="airplane.circle" size={32} color="#FF9500" />
                    <ThemedView style={styles.vueloInfo}>
                      <ThemedText type="defaultSemiBold" style={styles.vueloNumero}>
                        Vuelo {vuelo.numero_vuelo}
                      </ThemedText>
                      <ThemedText style={styles.vueloRuta}>
                        {vuelo.origen} → {vuelo.destino}
                      </ThemedText>
                    </ThemedView>
                  </ThemedView>
                  <ThemedView style={styles.vueloDetails}>
                    <ThemedText style={styles.detail}>Salida: {vuelo.fecha_salida}</ThemedText>
                    <ThemedText style={styles.detail}>Llegada: {vuelo.fecha_llegada}</ThemedText>
                    <ThemedText style={styles.detail}>Estado: {vuelo.estado}</ThemedText>
                    <ThemedText style={styles.detail}>
                      Capacidad: {vuelo.capacidad_asientos} asientos · Precio base: ${vuelo.precio_base}
                    </ThemedText>
                  </ThemedView>
                </ThemedView>
              ))
            )}
          </ThemedView>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    marginHorizontal: 16,
  },
  aerolineaCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  selectedCard: {
    backgroundColor: '#e3f2fd',
    borderLeftColor: '#007AFF',
  },
  aerolineaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aerolineaInfo: {
    marginLeft: 12,
    flex: 1,
  },
  aerolineaNombre: {
    fontSize: 16,
    fontWeight: '600',
  },
  aerolineaCodigo: {
    fontSize: 12,
    opacity: 0.6,
  },
  arrow: {
    fontSize: 20,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  loadingVuelos: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 8,
  },
  vuelosSection: {
    marginTop: 20,
  },
  noVuelos: {
    textAlign: 'center',
    opacity: 0.6,
    fontStyle: 'italic',
    marginVertical: 20,
  },
  vueloCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 16,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9500',
  },
  vueloHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  vueloInfo: {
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
  vueloDetails: {
    marginTop: 8,
    gap: 4,
  },
  detail: {
    fontSize: 13,
    opacity: 0.8,
  },
});
