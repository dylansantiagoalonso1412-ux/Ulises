import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

const API_BASE_URL = Platform.OS === 'ios' ? 'http://192.168.1.29:3000' : 'http://192.168.1.29:3000';

interface VueloBusqueda {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_salida: string;
  fecha_llegada: string;
  estado: string;
  capacidad_asientos: number;
  precio_base: number;
  aerolinea_nombre: string;
  codigo_iata: string;
}

export default function VuelosOrigenDestinoScreen() {
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [fecha, setFecha] = useState('');
  const [vuelos, setVuelos] = useState<VueloBusqueda[]>([]);
  const [loading, setLoading] = useState(false);

  const buscarVuelos = async () => {
    if (!origen.trim() || !destino.trim()) {
      Alert.alert('Error', 'Debes ingresar origen y destino');
      return;
    }

    try {
      setLoading(true);
      const params = new URLSearchParams({ origen, destino });
      if (fecha.trim()) {
        params.append('fecha', fecha.trim());
      }
      const response = await fetch(`${API_BASE_URL}/vuelos/buscar?${params.toString()}`);
      const data = await response.json();
      setVuelos(data);
    } catch (error) {
      console.error('Error buscando vuelos:', error);
      Alert.alert('Error', 'No se pudieron buscar los vuelos');
      setVuelos([]);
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
          name="location"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Vuelos por Origen y Destino</ThemedText>
      </ThemedView>

      <ThemedText style={styles.subtitle}>
        Ingresa origen, destino y opcionalmente una fecha (YYYY-MM-DD)
      </ThemedText>

      <ScrollView style={styles.container}>
        <ThemedView style={styles.searchSection}>
          <ThemedText style={styles.sectionTitle}>Parámetros de búsqueda</ThemedText>
          <ThemedView style={styles.inputsRow}>
            <TextInput
              style={styles.input}
              placeholder="Origen"
              value={origen}
              onChangeText={setOrigen}
            />
            <TextInput
              style={styles.input}
              placeholder="Destino"
              value={destino}
              onChangeText={setDestino}
            />
          </ThemedView>
          <TextInput
            style={styles.input}
            placeholder="Fecha (opcional, YYYY-MM-DD)"
            value={fecha}
            onChangeText={setFecha}
          />

          <TouchableOpacity style={styles.searchButton} onPress={buscarVuelos} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.searchButtonText}>Buscar vuelos</ThemedText>
            )}
          </TouchableOpacity>
        </ThemedView>

        <ThemedView style={styles.resultsSection}>
          <ThemedText style={styles.sectionTitle}>
            Resultados ({vuelos.length})
          </ThemedText>
          {vuelos.length === 0 ? (
            <ThemedText style={styles.noResults}>
              No se encontraron vuelos con los criterios proporcionados
            </ThemedText>
          ) : (
            vuelos.map((vuelo) => (
              <ThemedView key={vuelo.id_vuelo} style={styles.card}>
                <ThemedView style={styles.cardHeader}>
                  <IconSymbol name="airplane.circle" size={32} color="#FF9500" />
                  <ThemedView style={styles.cardInfo}>
                    <ThemedText type="defaultSemiBold" style={styles.vueloRuta}>
                      {vuelo.origen} → {vuelo.destino}
                    </ThemedText>
                    <ThemedText style={styles.vueloNumero}>
                      {vuelo.aerolinea_nombre} ({vuelo.codigo_iata}) · Vuelo {vuelo.numero_vuelo}
                    </ThemedText>
                  </ThemedView>
                </ThemedView>
                <ThemedView style={styles.detailsContainer}>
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
  inputsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  searchButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: 'bold',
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
    borderLeftColor: '#FF9500',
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
  vueloRuta: {
    fontSize: 16,
    fontWeight: '600',
  },
  vueloNumero: {
    fontSize: 13,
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
