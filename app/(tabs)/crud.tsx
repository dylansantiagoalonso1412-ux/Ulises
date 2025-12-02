import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const API_BASE = 'http://192.168.1.29:3000';

interface FormData {
  [key: string]: any;
}

interface Aerolinea {
  id_aerolinea: number;
  nombre: string;
  codigo_iata: string;
  pais_origen: string;
  fecha_fundacion: string | null;
  activo: number | boolean;
}

interface Vuelo {
  id_vuelo: number;
  id_aerolinea: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_salida: string;
  fecha_llegada: string;
  estado: string;
  capacidad_asientos: number;
  precio_base: number;
  aerolinea_nombre?: string;
  codigo_iata?: string;
}

interface Reservacion {
  id_reservacion: number;
  id_vuelo: number;
  nombre_pasajero: string;
  documento_identidad: string;
  asiento: string;
  fecha_reservacion: string;
  estado: string;
  precio_total: number;
  numero_vuelo?: string;
  origen?: string;
  destino?: string;
  aerolinea_nombre?: string;
  codigo_iata?: string;
}

export default function CRUDScreen() {
  const [activeTab, setActiveTab] = useState<'aerolineas' | 'vuelos' | 'reservaciones'>('aerolineas');
  const [aerolineas, setAerolineas] = useState<Aerolinea[]>([]);
  const [vuelos, setVuelos] = useState<Vuelo[]>([]);
  const [reservaciones, setReservaciones] = useState<Reservacion[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<FormData>({});
  const [aerolineasList, setAerolineasList] = useState<Aerolinea[]>([]);
  const [vuelosList, setVuelosList] = useState<Vuelo[]>([]);

  useEffect(() => {
    loadAerolineasForSelect();
    loadVuelosForSelect();
    if (activeTab === 'aerolineas') loadAerolineas();
    if (activeTab === 'vuelos') loadVuelos();
    if (activeTab === 'reservaciones') loadReservaciones();
  }, [activeTab]);

  const loadAerolineasForSelect = async () => {
    try {
      const response = await fetch(`${API_BASE}/aerolineas`);
      const data = await response.json();
      setAerolineasList(data);
    } catch (error) {
      console.error('Error loading aerolineas for select:', error);
    }
  };

  const loadVuelosForSelect = async () => {
    try {
      const response = await fetch(`${API_BASE}/vuelos`);
      const data = await response.json();
      setVuelosList(data);
    } catch (error) {
      console.error('Error loading vuelos for select:', error);
    }
  };

  const loadAerolineas = async () => {
    try {
      const response = await fetch(`${API_BASE}/aerolineas`);
      const data = await response.json();
      setAerolineas(data);
    } catch (error) {
      console.error('Error loading aerolineas:', error);
    }
  };

  const loadVuelos = async () => {
    try {
      const response = await fetch(`${API_BASE}/vuelos`);
      const data = await response.json();
      setVuelos(data);
    } catch (error) {
      console.error('Error loading vuelos:', error);
    }
  };

  const loadReservaciones = async () => {
    try {
      const response = await fetch(`${API_BASE}/reservaciones`);
      const data = await response.json();
      setReservaciones(data);
    } catch (error) {
      console.error('Error loading reservaciones:', error);
    }
  };

  const openModal = (item?: any) => {
    setEditingItem(item);
    if (item) {
      if (activeTab === 'aerolineas') {
        setFormData({
          id_aerolinea: item.id_aerolinea,
          nombre: item.nombre,
          codigo_iata: item.codigo_iata,
          pais_origen: item.pais_origen,
          fecha_fundacion: item.fecha_fundacion,
          activo: item.activo,
        });
      } else if (activeTab === 'vuelos') {
        setFormData({
          id_vuelo: item.id_vuelo,
          id_aerolinea: item.id_aerolinea,
          numero_vuelo: item.numero_vuelo,
          origen: item.origen,
          destino: item.destino,
          fecha_salida: item.fecha_salida,
          fecha_llegada: item.fecha_llegada,
          estado: item.estado,
          capacidad_asientos: item.capacidad_asientos,
          precio_base: item.precio_base,
        });
      } else if (activeTab === 'reservaciones') {
        setFormData({
          id_reservacion: item.id_reservacion,
          id_vuelo: item.id_vuelo,
          nombre_pasajero: item.nombre_pasajero,
          documento_identidad: item.documento_identidad,
          asiento: item.asiento,
          precio_total: item.precio_total,
        });
      }
    } else {
      setFormData({});
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingItem(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      const isEditing = !!editingItem;
      let url = '';
      let method: 'POST' | 'PUT' = isEditing ? 'PUT' : 'POST';

      if (activeTab === 'aerolineas') {
        if (isEditing) {
          const id = editingItem.id_aerolinea;
          if (!id) {
            Alert.alert('Error', 'No se encontró el ID de la aerolínea');
            return;
          }
          url = `${API_BASE}/aerolineas/${id}`;
        } else {
          url = `${API_BASE}/aerolineas`;
        }
      } else if (activeTab === 'vuelos') {
        if (isEditing) {
          const id = editingItem.id_vuelo;
          if (!id) {
            Alert.alert('Error', 'No se encontró el ID del vuelo');
            return;
          }
          url = `${API_BASE}/vuelos/${id}`;
        } else {
          url = `${API_BASE}/vuelos`;
        }
      } else if (activeTab === 'reservaciones') {
        if (isEditing) {
          const id = editingItem.id_reservacion;
          if (!id) {
            Alert.alert('Error', 'No se encontró el ID de la reservación');
            return;
          }
          url = `${API_BASE}/reservaciones/${id}`;
        } else {
          url = `${API_BASE}/reservaciones`;
        }
      }

      // Limpiar formData para eliminar valores undefined y campos extra
      const cleanFormData = { ...formData };
      Object.keys(cleanFormData).forEach(key => {
        if (cleanFormData[key] === undefined) {
          delete cleanFormData[key];
        }
      });

      // Eliminar IDs que no deben ir en el body según el tipo
      if (activeTab === 'aerolineas') {
        delete cleanFormData.id_aerolinea;
      } else if (activeTab === 'vuelos') {
        delete cleanFormData.id_vuelo;
      } else if (activeTab === 'reservaciones') {
        delete cleanFormData.id_reservacion;
      }

      // Validaciones básicas por tipo
      if (activeTab === 'aerolineas') {
        if (!cleanFormData.nombre || !cleanFormData.codigo_iata || !cleanFormData.pais_origen) {
          Alert.alert('Error', 'Nombre, código IATA y país de origen son obligatorios');
          return;
        }
      } else if (activeTab === 'vuelos') {
        if (!cleanFormData.id_aerolinea || !cleanFormData.numero_vuelo || !cleanFormData.origen || !cleanFormData.destino) {
          Alert.alert('Error', 'Faltan campos obligatorios del vuelo');
          return;
        }
      } else if (activeTab === 'reservaciones') {
        if (!cleanFormData.id_vuelo || !cleanFormData.nombre_pasajero || !cleanFormData.documento_identidad || !cleanFormData.asiento) {
          Alert.alert('Error', 'Faltan campos obligatorios de la reservación');
          return;
        }
      }

      console.log('Enviando petición:', method, url, cleanFormData);
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanFormData),
      });

      const responseData = await response.json();
      console.log('Respuesta del servidor:', response.status, responseData);

      if (response.ok) {
        closeModal();
        if (activeTab === 'aerolineas') loadAerolineas();
        if (activeTab === 'vuelos') loadVuelos();
        if (activeTab === 'reservaciones') loadReservaciones();
        Alert.alert('Éxito', responseData.message || `Datos ${isEditing ? 'actualizados' : 'creados'} correctamente`);
      } else {
        Alert.alert('Error', responseData.error || 'No se pudieron guardar los datos');
      }
    } catch (error) {
      console.error('Error en handleSave:', error);
      Alert.alert('Error', 'Error de conexión al servidor');
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Está seguro de eliminar este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              let url = '';
              let method: 'DELETE' | 'PUT' = 'DELETE';

              if (activeTab === 'aerolineas') {
                url = `${API_BASE}/aerolineas/${id}`;
                method = 'DELETE';
              } else if (activeTab === 'vuelos') {
                url = `${API_BASE}/vuelos/${id}`;
                method = 'DELETE';
              } else if (activeTab === 'reservaciones') {
                // Para reservaciones usaremos cancelar como "eliminar" lógica
                url = `${API_BASE}/reservaciones/${id}/cancelar`;
                method = 'PUT';
              }

              const response = await fetch(url, { method });
              if (response.ok) {
                if (activeTab === 'aerolineas') loadAerolineas();
                if (activeTab === 'vuelos') loadVuelos();
                if (activeTab === 'reservaciones') loadReservaciones();
                Alert.alert('Éxito', activeTab === 'reservaciones' ? 'Reservación cancelada' : 'Registro eliminado');
              }
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar');
            }
          },
        },
      ]
    );
  };

  const renderAerolineasForm = () => (
    <View style={styles.form}>
      <TextInput
        style={styles.input}
        placeholder="Nombre de la aerolínea"
        value={formData.nombre || ''}
        onChangeText={(text) => setFormData({ ...formData, nombre: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Código IATA (3 letras)"
        value={formData.codigo_iata || ''}
        onChangeText={(text) => setFormData({ ...formData, codigo_iata: text.toUpperCase() })}
      />
      <View style={styles.pickerContainer}>
        <Text style={styles.pickerLabel}>País de origen:</Text>
        <TextInput
          style={styles.input}
          placeholder="País de origen"
          value={formData.pais_origen || ''}
          onChangeText={(text) => setFormData({ ...formData, pais_origen: text })}
        />
      </View>
      <TextInput
        style={styles.input}
        placeholder="Fecha de fundación (YYYY-MM-DD)"
        value={formData.fecha_fundacion || ''}
        onChangeText={(text) => setFormData({ ...formData, fecha_fundacion: text })}
      />
      <View style={styles.pickerContainer}>
        <Text style={styles.pickerLabel}>Estado:</Text>
        <View style={styles.pickerButtons}>
          {['Activa', 'Inactiva'].map((estadoLabel) => {
            const value = estadoLabel === 'Activa';
            return (
              <TouchableOpacity
                key={estadoLabel}
                style={[
                  styles.pickerButton,
                  formData.activo === value && styles.pickerButtonSelected
                ]}
                onPress={() => setFormData((prev: FormData) => ({ ...prev, activo: value }))}
              >
                <Text style={[
                  styles.pickerButtonText,
                  formData.activo === value && styles.pickerButtonTextSelected
                ]}>
                  {estadoLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );

  const renderVuelosForm = () => (
    <View style={styles.form}>
      <View style={styles.pickerContainer}>
        <Text style={styles.pickerLabel}>Aerolínea:</Text>
        <ScrollView style={styles.pickerScroll} horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.pickerButtons}>
            {aerolineasList.map((aero) => (
              <TouchableOpacity
                key={aero.id_aerolinea}
                style={[
                  styles.pickerButton,
                  formData.id_aerolinea === aero.id_aerolinea && styles.pickerButtonSelected
                ]}
                onPress={() => setFormData((prev: FormData) => ({ ...prev, id_aerolinea: aero.id_aerolinea }))}
              >
                <Text style={[
                  styles.pickerButtonText,
                  formData.id_aerolinea === aero.id_aerolinea && styles.pickerButtonTextSelected
                ]}>
                  {aero.nombre} ({aero.codigo_iata})
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
      <TextInput
        style={styles.input}
        placeholder="Número de vuelo"
        value={formData.numero_vuelo || ''}
        onChangeText={(text) => setFormData({ ...formData, numero_vuelo: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Origen"
        value={formData.origen || ''}
        onChangeText={(text) => setFormData({ ...formData, origen: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Destino"
        value={formData.destino || ''}
        onChangeText={(text) => setFormData({ ...formData, destino: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Fecha y hora de salida (YYYY-MM-DD HH:MM:SS)"
        value={formData.fecha_salida || ''}
        onChangeText={(text) => setFormData({ ...formData, fecha_salida: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Fecha y hora de llegada (YYYY-MM-DD HH:MM:SS)"
        value={formData.fecha_llegada || ''}
        onChangeText={(text) => setFormData({ ...formData, fecha_llegada: text })}
      />
      <View style={styles.pickerContainer}>
        <Text style={styles.pickerLabel}>Estado del vuelo:</Text>
        <View style={styles.pickerButtons}>
          {['Programado', 'En Vuelo', 'Aterrizado', 'Cancelado'].map((estado) => (
            <TouchableOpacity
              key={estado}
              style={[
                styles.pickerButton,
                formData.estado === estado && styles.pickerButtonSelected
              ]}
              onPress={() => setFormData((prev: FormData) => ({ ...prev, estado }))}
            >
              <Text style={[
                styles.pickerButtonText,
                formData.estado === estado && styles.pickerButtonTextSelected
              ]}>
                {estado}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <TextInput
        style={styles.input}
        placeholder="Capacidad de asientos"
        value={formData.capacidad_asientos?.toString() || ''}
        onChangeText={(text) => setFormData({ ...formData, capacidad_asientos: parseInt(text) || 0 })}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Precio base"
        value={formData.precio_base?.toString() || ''}
        onChangeText={(text) => setFormData({ ...formData, precio_base: parseFloat(text) || 0 })}
        keyboardType="numeric"
      />
    </View>
  );

  const renderReservacionesForm = () => (
    <View style={styles.form}>
      <View style={styles.pickerContainer}>
        <Text style={styles.pickerLabel}>Vuelo:</Text>
        <ScrollView style={styles.pickerScroll} horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.pickerButtons}>
            {vuelosList.map((vuelo) => (
              <TouchableOpacity
                key={vuelo.id_vuelo}
                style={[
                  styles.pickerButton,
                  formData.id_vuelo === vuelo.id_vuelo && styles.pickerButtonSelected
                ]}
                onPress={() => setFormData((prev: FormData) => ({ ...prev, id_vuelo: vuelo.id_vuelo }))}
              >
                <Text style={[
                  styles.pickerButtonText,
                  formData.id_vuelo === vuelo.id_vuelo && styles.pickerButtonTextSelected
                ]}>
                  {vuelo.numero_vuelo} · {vuelo.origen} → {vuelo.destino}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
      <TextInput
        style={styles.input}
        placeholder="Nombre del pasajero"
        value={formData.nombre_pasajero || ''}
        onChangeText={(text) => setFormData({ ...formData, nombre_pasajero: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Documento de identidad"
        value={formData.documento_identidad || ''}
        onChangeText={(text) => setFormData({ ...formData, documento_identidad: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Asiento (ej. 12A)"
        value={formData.asiento || ''}
        onChangeText={(text) => setFormData({ ...formData, asiento: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Precio total"
        value={formData.precio_total?.toString() || ''}
        onChangeText={(text) => setFormData({ ...formData, precio_total: parseFloat(text) || 0 })}
        keyboardType="numeric"
      />
    </View>
  );

  const renderList = () => {
    const data = activeTab === 'aerolineas' ? aerolineas : 
                 activeTab === 'vuelos' ? vuelos : reservaciones;

    return (
      <ScrollView style={styles.list}>
        {data.map((item: any, index: number) => (
          <View key={`${activeTab}_${index}`} style={styles.item}>
            <View style={styles.itemInfo}>
              {activeTab === 'aerolineas' ? (
                <>
                  <Text style={styles.itemTitle}>{item.nombre}</Text>
                  <Text style={styles.itemDetail}>Código IATA: {item.codigo_iata}</Text>
                  <Text style={styles.itemDetail}>País: {item.pais_origen}</Text>
                </>
              ) : activeTab === 'vuelos' ? (
                <>
                  <Text style={styles.itemTitle}>Vuelo {item.numero_vuelo}</Text>
                  <Text style={styles.itemDetail}>{item.origen} → {item.destino}</Text>
                  <Text style={styles.itemDetail}>Salida: {item.fecha_salida}</Text>
                  <Text style={styles.itemDetail}>Llegada: {item.fecha_llegada}</Text>
                  <Text style={styles.itemDetail}>Capacidad: {item.capacidad_asientos}</Text>
                </>
              ) : (
                <>
                  <Text style={styles.itemTitle}>{item.nombre_pasajero}</Text>
                  <Text style={styles.itemDetail}>Documento: {item.documento_identidad}</Text>
                  <Text style={styles.itemDetail}>Asiento: {item.asiento}</Text>
                  <Text style={styles.itemDetail}>Vuelo {item.numero_vuelo} · {item.origen} → {item.destino}</Text>
                  <Text style={styles.itemDetail}>Precio: ${item.precio_total}</Text>
                </>
              )}
            </View>
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={[styles.button, styles.editButton]}
                onPress={() => openModal(item)}
              >
                <Text style={styles.buttonText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.deleteButton]}
                onPress={() => handleDelete(item.id_aerolinea || item.id_vuelo || item.id_reservacion)}
              >
                <Text style={styles.buttonText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        {(['aerolineas', 'vuelos', 'reservaciones'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.addButton} onPress={() => openModal()}>
        <Text style={styles.addButtonText}>+ Agregar {activeTab.slice(0, -1)}</Text>
      </TouchableOpacity>

      {renderList()}

      <Modal visible={modalVisible} animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Editar' : 'Agregar'} {activeTab.slice(0, -1)}
            </Text>
            <TouchableOpacity onPress={closeModal}>
              <Text style={styles.closeButton}>X</Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'aerolineas' && renderAerolineasForm()}
          {activeTab === 'vuelos' && renderVuelosForm()}
          {activeTab === 'reservaciones' && renderReservacionesForm()}

          <View style={styles.modalActions}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={closeModal}>
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSave}>
              <Text style={styles.buttonText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1120',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    padding: 10,
  },
  tab: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#38bdf8',
  },
  tabText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  activeTabText: {
    color: '#e5e7eb',
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#38bdf8',
    margin: 15,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  list: {
    flex: 1,
    padding: 15,
  },
  item: {
    backgroundColor: '#0f172a',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderRadius: 18,
    borderLeftWidth: 4,
    borderLeftColor: '#38bdf8',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  itemInfo: {
    flex: 1,
    marginRight: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e5e7eb',
  },
  itemDetail: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 2,
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    padding: 8,
    borderRadius: 5,
    marginLeft: 5,
  },
  editButton: {
    backgroundColor: '#f97316',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  saveButton: {
    backgroundColor: '#22c55e',
  },
  cancelButton: {
    backgroundColor: '#6b7280',
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#020617',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e5e7eb',
  },
  closeButton: {
    fontSize: 20,
    color: '#007AFF',
  },
  form: {
    padding: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#1f2937',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    marginBottom: 15,
  },
  pickerScroll: {
    maxHeight: 50,
  },
  pickerLabel: {
    fontSize: 16,
    marginBottom: 10,
    color: '#e5e7eb',
    fontWeight: '500',
  },
  pickerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pickerButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 2,
    backgroundColor: '#f9f9f9',
  },
  pickerButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  pickerButtonText: {
    fontSize: 14,
    color: '#666',
  },
  pickerButtonTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
});


