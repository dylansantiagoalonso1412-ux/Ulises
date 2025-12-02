import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet } from 'react-native';

const API_BASE_URL = Platform.OS === 'ios' ? 'http://192.168.1.29:3000' : 'http://192.168.1.29:3000';

interface ReservacionPlano {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_salida: string;
  fecha_llegada: string;
  estado: string;
  id_reservacion: number | null;
  nombre_pasajero: string | null;
  asiento: string | null;
  estado_reservacion: string | null;
}

interface VueloConReservaciones {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_salida: string;
  fecha_llegada: string;
  estado: string;
  reservaciones: {
    id_reservacion: number;
    nombre_pasajero: string;
    asiento: string;
    estado_reservacion: string;
  }[];
}

export default function VuelosConReservacionesScreen() {
  const [vuelos, setVuelos] = useState<VueloConReservaciones[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarVuelos();
  }, []);

  const cargarVuelos = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/vuelos/reservaciones`);
      const data: ReservacionPlano[] = await response.json();

      const mapa = new Map<number, VueloConReservaciones>();
      data.forEach((row) => {
        if (!mapa.has(row.id_vuelo)) {
          mapa.set(row.id_vuelo, {
            id_vuelo: row.id_vuelo,
            numero_vuelo: row.numero_vuelo,
            origen: row.origen,
            destino: row.destino,
            fecha_salida: row.fecha_salida,
            fecha_llegada: row.fecha_llegada,
            estado: row.estado,
            reservaciones: [],
          });
        }
        const vuelo = mapa.get(row.id_vuelo)!;
        if (row.id_reservacion) {
          vuelo.reservaciones.push({
            id_reservacion: row.id_reservacion,
            nombre_pasajero: row.nombre_pasajero || '',
            asiento: row.asiento || '',
            estado_reservacion: row.estado_reservacion || '',
          });
        }
      });

      setVuelos(Array.from(mapa.values()));
    } catch (error) {
      console.error('Error cargando vuelos con reservaciones:', error);
      Alert.alert('Error', 'No se pudieron cargar los vuelos con reservaciones');
      setVuelos([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <ThemedText style={styles.loadingText}>Cargando vuelos y reservaciones...</ThemedText>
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
          name="tray.full"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Vuelos con Reservaciones</ThemedText>
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        Lista de vuelos junto con sus reservaciones asociadas
      </ThemedText>

      <ScrollView style={styles.container}>
        {vuelos.length === 0 ? (
          <ThemedText style={styles.noVuelos}>No hay vuelos cargados en el sistema</ThemedText>
        ) : (
          vuelos.map((vuelo) => (
            <ThemedView key={vuelo.id_vuelo} style={styles.vueloCard}>
              <ThemedView style={styles.vueloHeader}>
                <IconSymbol name="airplane.circle" size={32} color="#007AFF" />
                <ThemedView style={styles.vueloInfo}>
                  <ThemedText type="defaultSemiBold" style={styles.vueloTitulo}>
                    Vuelo {vuelo.numero_vuelo}
                  </ThemedText>
                  <ThemedText style={styles.vueloRuta}>
                    {vuelo.origen} → {vuelo.destino}
                  </ThemedText>
                  <ThemedText style={styles.vueloFechas}>
                    {vuelo.fecha_salida} · {vuelo.fecha_llegada}
                  </ThemedText>
                  <ThemedText style={styles.vueloEstado}>Estado: {vuelo.estado}</ThemedText>
                </ThemedView>
              </ThemedView>

              <ThemedView style={styles.reservacionesSection}>
                <ThemedText style={styles.reservacionesTitle}>
                  Reservaciones ({vuelo.reservaciones.length})
                </ThemedText>
                {vuelo.reservaciones.length === 0 ? (
                  <ThemedText style={styles.noReservaciones}>No hay reservaciones para este vuelo</ThemedText>
                ) : (
                  vuelo.reservaciones.map((res) => (
                    <ThemedView key={res.id_reservacion} style={styles.reservacionCard}>
                      <ThemedText style={styles.reservacionNombre}>{res.nombre_pasajero}</ThemedText>
                      <ThemedText style={styles.reservacionDetalle}>Asiento: {res.asiento}</ThemedText>
                      <ThemedText style={styles.reservacionDetalle}>Estado: {res.estado_reservacion}</ThemedText>
                    </ThemedView>
                  ))
                )}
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
  vueloCard: {
    backgroundColor: '#f8f9fa',
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
    padding: 16,
  },
  vueloHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  vueloInfo: {
    marginLeft: 12,
    flex: 1,
  },
  vueloTitulo: {
    fontSize: 16,
    fontWeight: '600',
  },
  vueloRuta: {
    fontSize: 14,
    opacity: 0.7,
  },
  vueloFechas: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 2,
  },
  vueloEstado: {
    fontSize: 13,
    marginTop: 4,
  },
  reservacionesSection: {
    marginTop: 12,
  },
  reservacionesTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  noReservaciones: {
    fontSize: 13,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  reservacionCard: {
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  reservacionNombre: {
    fontSize: 14,
    fontWeight: '600',
  },
  reservacionDetalle: {
    fontSize: 12,
    opacity: 0.8,
  },
});
