// screens/Admin/Vacantes.tsx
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
import { getVacantes, deleteVacante, Vacante } from '../../services/VacanteStorage';

export default function Vacantes({ navigation }: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVacante, setSelectedVacante] = useState<Vacante | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [vacantes, setVacantes] = useState<Vacante[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadVacantes();
    }, [])
  );

  const loadVacantes = async () => {
    setLoading(true);
    try {
      const data = await getVacantes();
      setVacantes(data);
      console.log('📊 Vacantes cargadas:', data.length);
    } catch (error) {
      console.error('Error cargando vacantes:', error);
      Alert.alert('Error', 'No se pudieron cargar las vacantes');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVacantes();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Activa': return '#34D399';
      case 'Pausada': return '#F59E0B';
      case 'Cerrada': return '#EF4444';
      default: return '#64748B';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Activa': return 'checkmark-circle-outline';
      case 'Pausada': return 'pause-outline';
      case 'Cerrada': return 'close-circle-outline';
      default: return 'ellipse-outline';
    }
  };

  const filteredVacantes = vacantes.filter(v => 
    v.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleVacantePress = (vacante: Vacante) => {
    setSelectedVacante(vacante);
    setModalVisible(true);
  };

  const handleAddVacante = () => {
    navigation.navigate('CrearVacante');
  };

  const handleDeleteVacante = (id: string, title: string) => {
    Alert.alert(
      'Eliminar Vacante',
      `¿Estás seguro de que quieres eliminar "${title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteVacante(id);
              await loadVacantes();
              setModalVisible(false);
              Alert.alert('✅ Vacante eliminada', `"${title}" ha sido eliminada correctamente`);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la vacante');
            }
          },
        },
      ]
    );
  };

  const renderModal = () => {
    if (!selectedVacante) return null;

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalles de la Vacante</Text>
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close-outline" size={24} color="#F8FAFC" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeaderInfo}>
                <LinearGradient
                  colors={['#4F46E5', '#7C3AED']}
                  style={styles.modalAvatar}
                >
                  <Text style={styles.modalAvatarText}>{selectedVacante.companyAvatar}</Text>
                </LinearGradient>
                <View style={styles.modalHeaderText}>
                  <Text style={styles.modalTitleText}>{selectedVacante.title}</Text>
                  <Text style={styles.modalCompanyText}>{selectedVacante.company}</Text>
                  <View style={[styles.modalStatus, { backgroundColor: getStatusColor(selectedVacante.status) + '20' }]}>
                    <Ionicons name={getStatusIcon(selectedVacante.status)} size={14} color={getStatusColor(selectedVacante.status)} />
                    <Text style={[styles.modalStatusText, { color: getStatusColor(selectedVacante.status) }]}>
                      {selectedVacante.status}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.modalSection}>
                <View style={styles.modalSectionHeader}>
                  <Ionicons name="information-circle-outline" size={18} color="#818CF8" />
                  <Text style={styles.modalSectionTitle}>Información General</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Ionicons name="location-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                  <Text style={styles.modalInfoText}>{selectedVacante.location}</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Ionicons name="people-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                  <Text style={styles.modalInfoText}>{selectedVacante.applicants} candidatos</Text>
                </View>
                {selectedVacante.salary && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="cash-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>{selectedVacante.salary}</Text>
                  </View>
                )}
                {selectedVacante.employmentType && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="briefcase-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>{selectedVacante.employmentType}</Text>
                  </View>
                )}
                {selectedVacante.modality && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="desktop-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>{selectedVacante.modality}</Text>
                  </View>
                )}
                <View style={styles.modalInfoItem}>
                  <Ionicons name="calendar-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                  <Text style={styles.modalInfoText}>Publicada: {selectedVacante.date}</Text>
                </View>
              </View>

              {selectedVacante.description && (
                <View style={styles.modalSection}>
                  <View style={styles.modalSectionHeader}>
                    <Ionicons name="document-text-outline" size={18} color="#818CF8" />
                    <Text style={styles.modalSectionTitle}>Descripción</Text>
                  </View>
                  <Text style={styles.modalDescription}>{selectedVacante.description}</Text>
                </View>
              )}

              {selectedVacante.requirements && selectedVacante.requirements.length > 0 && (
                <View style={styles.modalSection}>
                  <View style={styles.modalSectionHeader}>
                    <Ionicons name="construct-outline" size={18} color="#818CF8" />
                    <Text style={styles.modalSectionTitle}>Requisitos</Text>
                  </View>
                  <View style={styles.modalSkillsContainer}>
                    {selectedVacante.requirements.map((req, index) => (
                      <View key={index} style={styles.modalSkillTag}>
                        <Ionicons name="checkmark-circle-outline" size={12} color="#818CF8" />
                        <Text style={styles.modalSkillTagText}>{req}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity style={[styles.modalActionButton, styles.modalActionPrimary]}>
                  <Ionicons name="create-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.modalActionText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalActionButton, styles.modalActionDanger]}
                  onPress={() => handleDeleteVacante(selectedVacante.id, selectedVacante.title)}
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
          <Text style={styles.loadingText}>Cargando vacantes...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back-outline" size={24} color="#F8FAFC" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Vacantes</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={handleAddVacante}
            activeOpacity={0.7}
          >
            <Ionicons name="add-outline" size={24} color="#818CF8" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar vacantes..."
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

        <View style={styles.counterContainer}>
          <Text style={styles.counterText}>
            {filteredVacantes.length} {filteredVacantes.length === 1 ? 'vacante' : 'vacantes'} encontradas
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
          {filteredVacantes.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="briefcase-outline" size={64} color="#334155" />
              <Text style={styles.emptyTitle}>
                {searchTerm.length > 0 ? 'No hay resultados' : 'No hay vacantes registradas'}
              </Text>
              <Text style={styles.emptyText}>
                {searchTerm.length > 0 
                  ? 'Prueba con otro término de búsqueda' 
                  : 'Toca el botón "+" para agregar una vacante'}
              </Text>
            </View>
          ) : (
            filteredVacantes.map((vacante) => (
              <TouchableOpacity 
                key={vacante.id} 
                style={styles.card} 
                activeOpacity={0.7}
                onPress={() => handleVacantePress(vacante)}
              >
                <View style={styles.cardHeader}>
                  <LinearGradient
                    colors={['#4F46E5', '#7C3AED']}
                    style={styles.cardAvatar}
                  >
                    <Text style={styles.cardAvatarText}>{vacante.companyAvatar}</Text>
                  </LinearGradient>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle}>{vacante.title}</Text>
                    <Text style={styles.cardCompany}>{vacante.company}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(vacante.status) + '20' }]}>
                    <Ionicons name={getStatusIcon(vacante.status)} size={12} color={getStatusColor(vacante.status)} />
                    <Text style={[styles.statusText, { color: getStatusColor(vacante.status) }]}>
                      {vacante.status}
                    </Text>
                  </View>
                </View>
                <View style={styles.cardFooter}>
                  <View style={styles.cardDetail}>
                    <Ionicons name="location-outline" size={14} color="#64748B" />
                    <Text style={styles.cardDetailText}>{vacante.location}</Text>
                  </View>
                  <View style={styles.cardDetail}>
                    <Ionicons name="people-outline" size={14} color="#64748B" />
                    <Text style={styles.cardDetailText}>{vacante.applicants} candidatos</Text>
                  </View>
                  <Text style={styles.cardDate}>{vacante.date}</Text>
                </View>
                {vacante.salary && (
                  <View style={styles.cardSalary}>
                    <Ionicons name="cash-outline" size={12} color="#64748B" />
                    <Text style={styles.cardSalaryText}>{vacante.salary}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>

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
  cardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardAvatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  cardCompany: {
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
    marginRight: 16,
  },
  cardDetailText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  cardDate: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 'auto',
  },
  cardSalary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(51, 65, 85, 0.5)',
  },
  cardSalaryText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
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
  modalHeaderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
  },
  modalAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  modalAvatarText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  modalHeaderText: {
    flex: 1,
  },
  modalTitleText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  modalCompanyText: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 2,
  },
  modalStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  modalStatusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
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
    lineHeight: 20,
  },
  modalSkillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  modalSkillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  modalSkillTagText: {
    color: '#818CF8',
    fontSize: 13,
    marginLeft: 4,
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