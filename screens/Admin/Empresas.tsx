// screens/Admin/Empresas.tsx
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { getEmpresas, deleteEmpresa, Empresa } from '../../services/EmpresaStorage';

export default function Empresas({ navigation }: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmpresa, setSelectedEmpresa] = useState<Empresa | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Cargar empresas al montar el componente
  useFocusEffect(
    useCallback(() => {
      loadEmpresas();
    }, [])
  );

  const loadEmpresas = async () => {
    setLoading(true);
    try {
      const data = await getEmpresas();
      setEmpresas(data);
      console.log('📊 Empresas cargadas:', data.length);
    } catch (error) {
      console.error('Error cargando empresas:', error);
      Alert.alert('Error', 'No se pudieron cargar las empresas');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEmpresas();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Activa': return '#34D399';
      case 'Inactiva': return '#EF4444';
      case 'Pendiente': return '#F59E0B';
      default: return '#64748B';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Activa': return 'checkmark-circle-outline';
      case 'Inactiva': return 'close-circle-outline';
      case 'Pendiente': return 'time-outline';
      default: return 'ellipse-outline';
    }
  };

  const filteredEmpresas = empresas.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEmpresaPress = (empresa: Empresa) => {
    setSelectedEmpresa(empresa);
    setModalVisible(true);
  };

  const handleAddEmpresa = () => {
    navigation.navigate('CrearEmpresa');
  };

  const handleDeleteEmpresa = (id: string, name: string) => {
    Alert.alert(
      'Eliminar Empresa',
      `¿Estás seguro de que quieres eliminar "${name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEmpresa(id);
              await loadEmpresas();
              setModalVisible(false);
              Alert.alert('✅ Empresa eliminada', `"${name}" ha sido eliminada correctamente`);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la empresa');
            }
          },
        },
      ]
    );
  };

  const renderModal = () => {
    if (!selectedEmpresa) return null;

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header del modal */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Perfil de la Empresa</Text>
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close-outline" size={24} color="#F8FAFC" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Avatar y nombre */}
              <View style={styles.modalAvatarContainer}>
                <LinearGradient
                  colors={['#4F46E5', '#7C3AED']}
                  style={styles.modalAvatar}
                >
                  <Text style={styles.modalAvatarText}>{selectedEmpresa.avatar}</Text>
                </LinearGradient>
                <Text style={styles.modalName}>{selectedEmpresa.name}</Text>
                <Text style={styles.modalPosition}>{selectedEmpresa.industry}</Text>
                <View style={[styles.modalStatus, { backgroundColor: getStatusColor(selectedEmpresa.status) + '20' }]}>
                  <Ionicons name={getStatusIcon(selectedEmpresa.status)} size={14} color={getStatusColor(selectedEmpresa.status)} />
                  <Text style={[styles.modalStatusText, { color: getStatusColor(selectedEmpresa.status) }]}>
                    {selectedEmpresa.status}
                  </Text>
                </View>
              </View>

              {/* Información de contacto */}
              <View style={styles.modalSection}>
                <View style={styles.modalSectionHeader}>
                  <Ionicons name="call-outline" size={18} color="#818CF8" />
                  <Text style={styles.modalSectionTitle}>Información de Contacto</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Ionicons name="mail-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                  <Text style={styles.modalInfoText}>{selectedEmpresa.email}</Text>
                </View>
                {selectedEmpresa.phone && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="call-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>{selectedEmpresa.phone}</Text>
                  </View>
                )}
                {selectedEmpresa.website && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="globe-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>{selectedEmpresa.website}</Text>
                  </View>
                )}
                {selectedEmpresa.location && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="location-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>{selectedEmpresa.location}</Text>
                  </View>
                )}
              </View>

              {/* Detalles */}
              <View style={styles.modalSection}>
                <View style={styles.modalSectionHeader}>
                  <Ionicons name="stats-chart-outline" size={18} color="#818CF8" />
                  <Text style={styles.modalSectionTitle}>Detalles</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Ionicons name="people-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                  <Text style={styles.modalInfoText}>{selectedEmpresa.employees.toLocaleString()} empleados</Text>
                </View>
                {selectedEmpresa.createdAt && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="calendar-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>Registrada: {new Date(selectedEmpresa.createdAt).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</Text>
                  </View>
                )}
                {selectedEmpresa.description && (
                  <Text style={styles.modalDescription}>{selectedEmpresa.description}</Text>
                )}
              </View>

              {/* Botones de acción */}
              <View style={styles.modalActions}>
                <TouchableOpacity style={[styles.modalActionButton, styles.modalActionPrimary]}>
                  <Ionicons name="chatbubble-ellipses-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.modalActionText}>Contactar</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalActionButton, styles.modalActionDanger]}
                  onPress={() => handleDeleteEmpresa(selectedEmpresa.id, selectedEmpresa.name)}
                >
                  <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.modalActionText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4F46E5" />
          <Text style={styles.loadingText}>Cargando empresas...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back-outline" size={24} color="#F8FAFC" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Empresas</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={handleAddEmpresa}
            activeOpacity={0.7}
          >
            <Ionicons name="add-outline" size={24} color="#818CF8" />
          </TouchableOpacity>
        </View>

        {/* Búsqueda */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar empresas..."
            placeholderTextColor="#64748B"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={() => setSearchTerm('')}>
              <Ionicons name="close-circle" size={20} color="#64748B" />
            </TouchableOpacity>
          )}
        </View>

        {/* Contador de empresas */}
        <View style={styles.counterContainer}>
          <Text style={styles.counterText}>
            {filteredEmpresas.length} {filteredEmpresas.length === 1 ? 'empresa' : 'empresas'} encontradas
          </Text>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false} 
          style={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#4F46E5"
              colors={['#4F46E5']}
            />
          }
        >
          {filteredEmpresas.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="business-outline" size={64} color="#334155" />
              <Text style={styles.emptyTitle}>
                {searchTerm.length > 0 ? 'No hay resultados' : 'No hay empresas registradas'}
              </Text>
              <Text style={styles.emptyText}>
                {searchTerm.length > 0 
                  ? 'Prueba con otro término de búsqueda' 
                  : 'Toca el botón "+" para agregar una empresa'}
              </Text>
            </View>
          ) : (
            filteredEmpresas.map((empresa) => (
              <TouchableOpacity 
                key={empresa.id} 
                style={styles.card} 
                activeOpacity={0.7}
                onPress={() => handleEmpresaPress(empresa)}
              >
                <View style={styles.cardHeader}>
                  <LinearGradient
                    colors={['#4F46E5', '#7C3AED']}
                    style={styles.avatar}
                  >
                    <Text style={styles.avatarText}>{empresa.avatar}</Text>
                  </LinearGradient>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardName}>{empresa.name}</Text>
                    <Text style={styles.cardIndustry}>{empresa.industry}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(empresa.status) + '20' }]}>
                    <Ionicons name={getStatusIcon(empresa.status)} size={12} color={getStatusColor(empresa.status)} />
                    <Text style={[styles.statusText, { color: getStatusColor(empresa.status) }]}>
                      {empresa.status}
                    </Text>
                  </View>
                </View>
                <View style={styles.cardFooter}>
                  <View style={styles.cardDetail}>
                    <Ionicons name="people-outline" size={14} color="#64748B" />
                    <Text style={styles.cardDetailText}>{empresa.employees.toLocaleString()} empleados</Text>
                  </View>
                  <View style={styles.cardEmailContainer}>
                    <Ionicons name="mail-outline" size={14} color="#64748B" />
                    <Text style={styles.cardEmail}>{empresa.email}</Text>
                  </View>
                </View>
                {empresa.location && (
                  <View style={styles.cardLocation}>
                    <Ionicons name="location-outline" size={12} color="#64748B" />
                    <Text style={styles.cardLocationText}>{empresa.location}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>

      {/* Modal del perfil */}
      {renderModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 16,
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  backButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  addButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    margin: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  searchInput: {
    flex: 1,
    height: 44,
    color: '#F8FAFC',
    fontSize: 15,
    marginLeft: 10,
  },
  counterContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  counterText: {
    color: '#64748B',
    fontSize: 13,
  },
  content: {
    paddingHorizontal: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  cardIndustry: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  cardDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardDetailText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  cardEmailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  cardEmail: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  cardLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(51, 65, 85, 0.5)',
  },
  cardLocationText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  modalClose: {
    padding: 4,
  },
  modalAvatarContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalAvatarText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
  },
  modalName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  modalPosition: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 4,
  },
  modalStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  modalStatusText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  modalSection: {
    marginBottom: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  modalSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    marginLeft: 8,
  },
  modalInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalInfoIcon: {
    marginRight: 10,
  },
  modalInfoText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  modalDescription: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  modalActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  modalActionPrimary: {
    backgroundColor: '#4F46E5',
  },
  modalActionDanger: {
    backgroundColor: '#EF4444',
  },
  modalActionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
});