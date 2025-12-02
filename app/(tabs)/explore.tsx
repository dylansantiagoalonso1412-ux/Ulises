import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Fonts } from '@/constants/theme';

export default function TabTwoScreen() {
  const router = useRouter();

  const consultas = [
    {
      id: 1,
      title: 'Aerolíneas activas',
      description: 'Listar aerolíneas activas del sistema de vuelos',
      icon: 'airplane' as const,
      screen: '/aerolineas-activas'
    },
    {
      id: 2,
      title: 'Vuelos por aerolínea',
      description: 'Consultar vuelos registrados de una aerolínea',
      icon: 'airplane.circle' as const,
      screen: '/vuelos-aerolinea'
    },
    {
      id: 3,
      title: 'Vuelos por origen y destino',
      description: 'Mostrar vuelos de un origen a un destino específico',
      icon: 'location' as const,
      screen: '/vuelos-origen-destino'
    },
    {
      id: 4,
      title: 'Vuelos retrasados',
      description: 'Ver vuelos cuyo estado es retrasado',
      icon: 'clock.badge.exclamationmark' as const,
      screen: '/vuelos-retrasados'
    },
    {
      id: 5,
      title: 'Reservaciones por vuelo',
      description: 'Consultar reservaciones de un vuelo específico',
      icon: 'list.bullet.rectangle' as const,
      screen: '/reservaciones-vuelo'
    },
    {
      id: 6,
      title: 'Reservaciones por pasajero',
      description: 'Listar reservaciones asociadas a un pasajero',
      icon: 'person.crop.rectangle' as const,
      screen: '/reservaciones-pasajero'
    },
    {
      id: 7,
      title: 'Reservaciones confirmadas',
      description: 'Contar reservaciones confirmadas en el sistema',
      icon: 'checkmark.circle' as const,
      screen: '/reservaciones-confirmadas'
    },
    {
      id: 8,
      title: 'Vuelos con reservaciones',
      description: 'Mostrar vuelos junto con sus reservaciones',
      icon: 'tray.full' as const,
      screen: '/vuelos-con-reservaciones'
    },
    {
      id: 9,
      title: 'Mi ubicación',
      description: 'Ver tu ubicación actual y abrirla en Google Maps',
      icon: 'location' as const,
      screen: '/ubicacion'
    }
  ];

  const handlePress = (screen: string) => {
    router.push(screen as any);
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#e0f2fe', dark: '#0f172a' }}
      headerImage={
        <IconSymbol
          size={260}
          color="#38bdf8"
          name="airplane.circle"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText
          type="title"
          style={{
            fontFamily: Fonts.rounded,
          }}>
          Consultas del Sistema de Vuelos
        </ThemedText>
      </ThemedView>
      
      <ThemedText style={styles.subtitle}>
        Selecciona una consulta para explorar aerolíneas, vuelos y reservaciones
      </ThemedText>

      <ScrollView style={styles.container}>
        {consultas.map((consulta) => (
          <TouchableOpacity
            key={consulta.id}
            style={styles.card}
            onPress={() => handlePress(consulta.screen)}
            activeOpacity={0.7}
          >
            <ThemedView style={styles.cardHeader}>
              <IconSymbol
                name={consulta.icon}
                size={24}
                color="#007AFF"
                style={styles.icon}
              />
              <ThemedText type="subtitle" style={styles.cardTitle}>
                {consulta.title}
              </ThemedText>
            </ThemedView>
            <ThemedText style={styles.cardDescription}>
              {consulta.description}
            </ThemedText>
            <ThemedView style={styles.cardFooter}>
              <ThemedText style={styles.arrowText}>→</ThemedText>
            </ThemedView>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#38bdf8',
    bottom: -60,
    left: -20,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.8,
    marginBottom: 20,
    textAlign: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  card: {
    backgroundColor: '#ffffff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: 12,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  cardDescription: {
    fontSize: 12,
    opacity: 0.7,
    lineHeight: 18,
  },
  cardFooter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 20,
    color: '#0f766e',
    fontWeight: 'bold',
  },
});
