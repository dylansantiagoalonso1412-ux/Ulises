import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

const API_BASE_URL = Platform.OS === 'ios' ? 'http://192.168.1.29:3000' : 'http://192.168.1.29:3000';

interface ReservacionVuelo {
  id_reservacion: number;
  nombre_pasajero: string;
  documento_identidad: string;
  asiento: string;
  fecha_reservacion: string;
  estado: string;
  precio_total: number;
}

export default function ReservacionesVueloScreen() {
  const [vueloId, setVueloId] = useState('');
  const [reservaciones, setReservaciones] = useState<ReservacionVuelo[]>([]);
  const [loading, setLoading] = useState(false);

  const cargarReservaciones = async () => {
    if (!vueloId.trim()) {
      Alert.alert('Error', 'Ingresa un ID de vuelo');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/vuelos/${vueloId}/reservaciones`);
      const data = await response.json();
      setReservaciones(data);
    } catch (error) {
      console.error('Error cargando reservaciones:', error);
      Alert.alert('Error', 'No se pudieron cargar las reservaciones del vuelo');
      setReservaciones([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="list.bullet.rectangle"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Reservaciones por Vuelo</ThemedText>
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        Ingresa el ID de un vuelo para ver sus reservaciones
      </ThemedText>

      <ScrollView style={styles.container}>
        <ThemedView style={styles.searchSection}>
          <ThemedText style={styles.sectionTitle}>Buscar vuelo</ThemedText>
          <ThemedView style={styles.searchRow}>
            <TextInput
              style={styles.input}
              placeholder="ID de vuelo"
              value={vueloId}
              onChangeText={setVueloId}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.searchButton} onPress={cargarReservaciones} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <IconSymbol name="magnifyingglass" size={20} color="#fff" />
              )}
            </TouchableOpacity>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.resultsSection}>
          <ThemedText style={styles.sectionTitle}>
            Reservaciones ({reservaciones.length})
          </ThemedText>
          {reservaciones.length === 0 ? (
            <ThemedText style={styles.noResults}>
              No hay reservaciones registradas para este vuelo
            </ThemedText>
          ) : (
            reservaciones.map((res) => (
              <ThemedView key={res.id_reservacion} style={styles.card}>
                <ThemedView style={styles.cardHeader}>
                  <IconSymbol name="person.crop.rectangle" size={32} color="#007AFF" />
                  <ThemedView style={styles.cardInfo}>
                    <ThemedText type="defaultSemiBold" style={styles.nombrePasajero}>
                      {res.nombre_pasajero}
                    </ThemedText>
                    <ThemedText style={styles.documento}>{res.documento_identidad}</ThemedText>
                  </ThemedView>
                </ThemedView>
                <ThemedView style={styles.detailsContainer}>
                  <ThemedText style={styles.detail}>Asiento: {res.asiento}</ThemedText>
                  <ThemedText style={styles.detail}>Fecha: {res.fecha_reservacion}</ThemedText>
                  <ThemedText style={styles.detail}>Estado: {res.estado}</ThemedText>
                  <ThemedText style={styles.detail}>Precio: ${res.precio_total}</ThemedText>
                </ThemedView>
              </ThemedView>
            ))
          )}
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
  searchSection: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    margin: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultsSection: {
    marginTop: 8,
  },
  noResults: {
    textAlign: 'center',
    opacity: 0.6,
    fontStyle: 'italic',
    marginVertical: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 16,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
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
  nombrePasajero: {
    fontSize: 16,
    fontWeight: '600',
  },
  documento: {
    fontSize: 12,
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
});
