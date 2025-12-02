import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const API_BASE_URL = Platform.OS === 'ios' ? 'http://192.168.1.29:3000' : 'http://192.168.1.29:3000';

interface Aerolinea {
  id_aerolinea: number;
  nombre: string;
  codigo_iata: string;
  pais_origen: string;
}

interface VueloHoy {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_salida: string;
  fecha_llegada: string;
  estado: string;
  aerolinea_nombre: string;
}

interface VueloRetrasado {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_salida: string;
  fecha_llegada: string;
  estado: string;
}

interface ReservacionesConfirmadas {
  total_confirmadas: number;
}

interface EstadisticaAerolinea {
  id_aerolinea: number;
  nombre: string;
  codigo_iata: string;
  total_vuelos: number;
  total_reservaciones: number;
  ingresos: number;
}

export default function HomeScreen() {
  const [aerolineas, setAerolineas] = useState<Aerolinea[]>([]);
  const [vuelosHoy, setVuelosHoy] = useState<VueloHoy[]>([]);
  const [vuelosRetrasados, setVuelosRetrasados] = useState<VueloRetrasado[]>([]);
  const [reservacionesConfirmadas, setReservacionesConfirmadas] = useState<ReservacionesConfirmadas | null>(null);
  const [estadisticas, setEstadisticas] = useState<EstadisticaAerolinea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const fetchJson = async <T,>(url: string): Promise<T> => {
    const res = await fetch(url);
    const contentType = res.headers.get('content-type') || '';

    if (!res.ok) {
      const text = await res.text();
      console.log('Error HTTP en', url, 'status:', res.status, 'body:', text.slice(0, 200));
      throw new Error(`Error HTTP ${res.status} al llamar ${url}`);
    }

    if (!contentType.includes('application/json')) {
      const text = await res.text();
      console.log('Respuesta no JSON en', url, 'content-type:', contentType, 'body inicio:', text.slice(0, 200));
      throw new Error(`Respuesta no JSON desde ${url}`);
    }

    return (res.json() as unknown) as T;
  };

  const cargarDatos = async () => {
    try {
      setLoading(true);

      const [aerolineasData, vuelosHoyData, retrasadosData, confirmadasData, estadisticasData] = await Promise.all([
        fetchJson<Aerolinea[]>(`${API_BASE_URL}/aerolineas/activas`),
        fetchJson<VueloHoy[]>(`${API_BASE_URL}/vuelos/hoy`),
        fetchJson<VueloRetrasado[]>(`${API_BASE_URL}/vuelos/retrasados`),
        fetchJson<ReservacionesConfirmadas>(`${API_BASE_URL}/reservaciones/confirmadas`),
        fetchJson<EstadisticaAerolinea[]>(`${API_BASE_URL}/estadisticas/aerolineas`),
      ]);

      setAerolineas(aerolineasData);
      setVuelosHoy(vuelosHoyData);
      setVuelosRetrasados(retrasadosData);
      setReservacionesConfirmadas(confirmadasData);
      setEstadisticas(estadisticasData);
    } catch (error) {
      console.error('Error cargando datos de vuelos:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos del sistema de vuelos');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C5CE7" />
        <ThemedText style={styles.loadingText}>Cargando panel del sistema de vuelos...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#191720', dark: '#050509' }}
      headerImage={<ThemedView />}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title" style={styles.titleText}>Sistema de Vuelos</ThemedText>
      </ThemedView>
      <ThemedText style={styles.subtitle}>Panel de control de aerolíneas, vuelos y reservaciones</ThemedText>

      <ThemedView style={styles.summaryRow}>
        <ThemedView style={[styles.summaryCard, styles.cardPurple]}>
          <ThemedText style={styles.summaryLabel}>Aerolíneas activas</ThemedText>
          <ThemedText style={styles.summaryValue}>{aerolineas.length}</ThemedText>
        </ThemedView>
        <ThemedView style={[styles.summaryCard, styles.cardBlue]}>
          <ThemedText style={styles.summaryLabel}>Vuelos hoy</ThemedText>
          <ThemedText style={styles.summaryValue}>{vuelosHoy.length}</ThemedText>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.summaryRow}>
        <ThemedView style={[styles.summaryCard, styles.cardOrange]}>
          <ThemedText style={styles.summaryLabel}>Vuelos retrasados</ThemedText>
          <ThemedText style={styles.summaryValue}>{vuelosRetrasados.length}</ThemedText>
        </ThemedView>
        <ThemedView style={[styles.summaryCard, styles.cardGreen]}>
          <ThemedText style={styles.summaryLabel}>Reservaciones confirmadas</ThemedText>
          <ThemedText style={styles.summaryValue}>{reservacionesConfirmadas?.total_confirmadas ?? 0}</ThemedText>
        </ThemedView>
      </ThemedView>

      {/* Listas de detalle */}
      <ScrollView style={styles.content}>
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Vuelos programados para hoy</ThemedText>
          {vuelosHoy.length === 0 ? (
            <ThemedText style={styles.emptyText}>No hay vuelos programados para hoy</ThemedText>
          ) : (
            vuelosHoy.map((vuelo) => (
              <ThemedView key={vuelo.id_vuelo} style={styles.flightCard}>
                <ThemedText style={styles.flightRoute}>{vuelo.origen} → {vuelo.destino}</ThemedText>
                <ThemedText style={styles.flightSubtitle}>{vuelo.aerolinea_nombre} · Vuelo {vuelo.numero_vuelo}</ThemedText>
                <ThemedText style={styles.flightDetail}>Salida: {vuelo.fecha_salida}</ThemedText>
                <ThemedText style={styles.flightDetail}>Llegada: {vuelo.fecha_llegada}</ThemedText>
                <ThemedText style={styles.flightStatus}>Estado: {vuelo.estado}</ThemedText>
              </ThemedView>
            ))
          )}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Vuelos retrasados</ThemedText>
          {vuelosRetrasados.length === 0 ? (
            <ThemedText style={styles.emptyText}>No hay vuelos retrasados</ThemedText>
          ) : (
            vuelosRetrasados.map((vuelo) => (
              <ThemedView key={vuelo.id_vuelo} style={styles.delayedCard}>
                <ThemedText style={styles.flightRoute}>{vuelo.origen} → {vuelo.destino}</ThemedText>
                <ThemedText style={styles.flightSubtitle}>Vuelo {vuelo.numero_vuelo}</ThemedText>
                <ThemedText style={styles.flightDetail}>Salida: {vuelo.fecha_salida}</ThemedText>
                <ThemedText style={styles.flightDetail}>Llegada: {vuelo.fecha_llegada}</ThemedText>
                <ThemedText style={styles.delayedStatus}>Estado: {vuelo.estado}</ThemedText>
              </ThemedView>
            ))
          )}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Top aerolíneas por ingresos</ThemedText>
          {estadisticas.length === 0 ? (
            <ThemedText style={styles.emptyText}>No hay estadísticas disponibles</ThemedText>
          ) : (
            estadisticas.map((aero) => (
              <ThemedView key={aero.id_aerolinea} style={styles.airlineCard}>
                <ThemedText style={styles.airlineName}>{aero.nombre} ({aero.codigo_iata})</ThemedText>
                <ThemedText style={styles.airlineDetail}>Vuelos: {aero.total_vuelos} · Reservaciones: {aero.total_reservaciones}</ThemedText>
                <ThemedText style={styles.airlineIncome}>Ingresos: ${aero.ingresos}</ThemedText>
              </ThemedView>
            ))
          )}
        </ThemedView>
      </ScrollView>

      {/* Botón de refresh */}
      <TouchableOpacity style={styles.refreshButton} onPress={cargarDatos}>
        <ThemedText style={styles.refreshText}>Actualizar panel</ThemedText>
      </TouchableOpacity>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#2C2C3A',
  },
  cardPurple: {
    backgroundColor: '#6C5CE7',
  },
  cardBlue: {
    backgroundColor: '#0984E3',
  },
  cardOrange: {
    backgroundColor: '#E17055',
  },
  cardGreen: {
    backgroundColor: '#00B894',
  },
  summaryLabel: {
    fontSize: 12,
    opacity: 0.85,
    color: '#FFFFFF',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  content: {
    flex: 1,
    marginTop: 8,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  flightCard: {
    backgroundColor: '#F8F9FF',
    padding: 12,
    marginVertical: 4,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#6C5CE7',
  },
  delayedCard: {
    backgroundColor: '#FFF5F5',
    padding: 12,
    marginVertical: 4,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#E17055',
  },
  flightRoute: {
    fontSize: 16,
    fontWeight: '600',
  },
  flightSubtitle: {
    fontSize: 13,
    opacity: 0.75,
    marginTop: 2,
  },
  flightDetail: {
    fontSize: 12,
    opacity: 0.8,
  },
  flightStatus: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  delayedStatus: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
    color: '#D63031',
  },
  airlineCard: {
    backgroundColor: '#F3F4FA',
    padding: 12,
    marginVertical: 4,
    borderRadius: 10,
  },
  airlineName: {
    fontSize: 15,
    fontWeight: '600',
  },
  airlineDetail: {
    fontSize: 12,
    opacity: 0.8,
    marginTop: 2,
  },
  airlineIncome: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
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
  refreshButton: {
    backgroundColor: '#6C5CE7',
    padding: 12,
    borderRadius: 999,
    alignItems: 'center',
    marginVertical: 16,
  },
  refreshText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  reactLogo: {
    height: 0,
    width: 0,
  },
});
