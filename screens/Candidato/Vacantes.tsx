// screens/Candidato/BuscarVacantes.tsx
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
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { getVacantes, Vacante } from '../../services/VacanteStorage';

const { width } = Dimensions.get('window');

interface VacanteItemProps {
  vacante: Vacante;
  onPress?: () => void;
  onApply?: () => void;
}

const VacanteItem: React.FC<VacanteItemProps> = ({ vacante, onPress, onApply }) => {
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

  return (
    <TouchableOpacity style={styles.vacanteCard} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.vacanteHeader}>
        <LinearGradient
          colors={['#4F46E5', '#7C3AED']}
          style={styles.vacanteAvatar}
        >
          <Text style={styles.vacanteAvatarText}>{vacante.companyAvatar || 'V'}</Text>
        </LinearGradient>
        <View style={styles.vacanteInfo}>
          <Text style={styles.vacanteTitle}>{vacante.title}</Text>
          <Text style={styles.vacanteCompany}>{vacante.company}</Text>
        </View>
        <View style={[styles.vacanteStatus, { backgroundColor: getStatusColor(vacante.status) + '20' }]}>
          <Ionicons name={getStatusIcon(vacante.status)} size={10} color={getStatusColor(vacante.status)} />
          <Text style={[styles.vacanteStatusText, { color: getStatusColor(vacante.status) }]}>
            {vacante.status}
          </Text>
        </View>
      </View>

      <View style={styles.vacanteDetails}>
        <View style={styles.vacanteDetail}>
          <Ionicons name="location-outline" size={14} color="#64748B" />
          <Text style={styles.vacanteDetailText}>{vacante.location || 'No especificada'}</Text>
        </View>
        <View style={styles.vacanteDetail}>
          <Ionicons name="people-outline" size={14} color="#64748B" />
          <Text style={styles.vacanteDetailText}>{vacante.applicants || 0} candidatos</Text>
        </View>
        {vacante.salary && (
          <View style={styles.vacanteDetail}>
            <Ionicons name="cash-outline" size={14} color="#64748B" />
            <Text style={styles.vacanteDetailText}>{vacante.salary}</Text>
          </View>
        )}
      </View>

      {vacante.requirements && vacante.requirements.length > 0 && (
        <View style={styles.vacanteSkills}>
          {vacante.requirements.slice(0, 3).map((req, index) => (
            <View key={index} style={styles.vacanteSkillTag}>
              <Text style={styles.vacanteSkillText}>{req}</Text>
            </View>
          ))}
          {vacante.requirements.length > 3 && (
            <View style={styles.vacanteSkillTag}>
              <Text style={styles.vacanteSkillText}>+{vacante.requirements.length - 3}</Text>
            </View>
          )}
        </View>
      )}

      <TouchableOpacity 
        style={styles.applyButton}
        onPress={onApply}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={['#4F46E5', '#7C3AED']}
          style={styles.applyGradient}
        >
          <Text style={styles.applyButtonText}>Postularme</Text>
          <Ionicons name="arrow-forward-outline" size={16} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

export default function BuscarVacantes({ navigation }: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVacante, setSelectedVacante] = useState<Vacante | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [vacantes, setVacantes] = useState<Vacante[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState<string | null>(null);

  const filterTypes = ['Todas', 'Remoto', 'Presencial', 'Híbrido'];

  useFocusEffect(
    useCallback(() => {
      loadVacantes();
    }, [])
  );

  const loadVacantes = async () => {
    setLoading(true);
    try {
      const data = await getVacantes();
      // Solo mostrar vacantes activas
      const activas = data.filter(v => v.status === 'Activa');
      setVacantes(activas);
      console.log('📊 Vacantes activas cargadas:', activas.length);
    } catch (error) {
      console.error('Error cargando vacantes:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVacantes();
    setRefreshing(false);
  };

  const filteredVacantes = vacantes.filter(v => {
    const matchSearch = v.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        v.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        v.location?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFilter = filterType ? v.modality === filterType : true;
    return matchSearch && matchFilter;
  });

  const handleVacantePress = (vacante: Vacante) => {
    setSelectedVacante(vacante);
    setModalVisible(true);
  };

  const handleApply = (vacante: Vacante) => {
    Alert.alert(
      'Postularme',
      `¿Estás seguro de que quieres postularte a "${vacante.title}" en ${vacante.company}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Postularme', 
          onPress: () => {
            Alert.alert(
              '✅ Postulación enviada',
              `Te has postulado exitosamente a "${vacante.title}"`,
              [{ text: 'OK' }]
            );
          }
        },
      ]
    );
  };

  const renderModal = () => {
    if (!selectedVacante) return null;

    const requirements = Array.isArray(selectedVacante.requirements) ? selectedVacante.requirements : [];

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
              <Text style={styles.modalTitle}>Detalle de Vacante</Text>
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
                  <Text style={styles.modalAvatarText}>{selectedVacante.companyAvatar || 'V'}</Text>
                </LinearGradient>
                <View style={styles.modalHeaderText}>
                  <Text style={styles.modalTitleText}>{selectedVacante.title}</Text>
                  <Text style={styles.modalCompanyText}>{selectedVacante.company}</Text>
                  <View style={[styles.modalStatus, { backgroundColor: getStatusColor(selectedVacante.status) + '20' }]}>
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
                  <Text style={styles.modalInfoText}>{selectedVacante.location || 'No especificada'}</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Ionicons name="people-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                  <Text style={styles.modalInfoText}>{selectedVacante.applicants || 0} candidatos</Text>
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
                  <Text style={styles.modalInfoText}>Publicada: {selectedVacante.date || 'Reciente'}</Text>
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

              {requirements.length > 0 && (
                <View style={styles.modalSection}>
                  <View style={styles.modalSectionHeader}>
                    <Ionicons name="construct-outline" size={18} color="#818CF8" />
                    <Text style={styles.modalSectionTitle}>Requisitos</Text>
                  </View>
                  <View style={styles.modalSkillsContainer}>
                    {requirements.map((req, index) => (
                      <View key={index} style={styles.modalSkillTag}>
                        <Ionicons name="checkmark-circle-outline" size={12} color="#818CF8" />
                        <Text style={styles.modalSkillTagText}>{req}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalActionButton, styles.modalActionPrimary]}
                  onPress={() => {
                    setModalVisible(false);
                    handleApply(selectedVacante);
                  }}
                >
                  <Ionicons name="send-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.modalActionText}>Postularme</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalActionButton, styles.modalActionSecondary]}
                  onPress={() => {
                    setModalVisible(false);
                    Alert.alert('Guardar', `Vacante guardada en favoritos`);
                  }}
                >
                  <Ionicons name="bookmark-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.modalActionText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Activa': return '#34D399';
      case 'Pausada': return '#F59E0B';
      case 'Cerrada': return '#EF4444';
      default: return '#64748B';
    }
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back-outline" size={24} color="#F8FAFC" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Buscar Vacantes</Text>
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setFilterType(null)}
            activeOpacity={0.7}
          >
            <Ionicons name="options-outline" size={24} color="#818CF8" />
          </TouchableOpacity>
        </View>

        {/* Búsqueda */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar vacantes, empresas..."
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

        {/* Filtros */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filtersContainer}
          contentContainerStyle={styles.filtersContent}
        >
          {filterTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.filterChip,
                (filterType === type || (type === 'Todas' && !filterType)) && styles.filterChipActive,
              ]}
              onPress={() => setFilterType(type === 'Todas' ? null : type)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  (filterType === type || (type === 'Todas' && !filterType)) && styles.filterChipTextActive,
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Contador */}
        <View style={styles.counterContainer}>
          <Text style={styles.counterText}>
            {filteredVacantes.length} {filteredVacantes.length === 1 ? 'vacante' : 'vacantes'} disponibles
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
                {searchTerm.length > 0 ? 'No hay resultados' : 'No hay vacantes disponibles'}
              </Text>
              <Text style={styles.emptyText}>
                {searchTerm.length > 0 
                  ? 'Prueba con otro término de búsqueda' 
                  : 'Vuelve más tarde, estamos actualizando las oportunidades'}
              </Text>
            </View>
          ) : (
            filteredVacantes.map((vacante) => (
              <VacanteItem
                key={vacante.id}
                vacante={vacante}
                onPress={() => handleVacantePress(vacante)}
                onApply={() => handleApply(vacante)}
              />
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
  filterButton: {
    padding: 8,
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
  filtersContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filtersContent: {
    paddingVertical: 4,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: 'rgba(79, 70, 229, 0.2)',
    borderColor: '#4F46E5',
  },
  filterChipText: {
    color: '#94A3B8',
    fontSize: 13,
  },
  filterChipTextActive: {
    color: '#818CF8',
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
  vacanteCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  vacanteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  vacanteAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  vacanteAvatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  vacanteInfo: {
    flex: 1,
  },
  vacanteTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  vacanteCompany: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  vacanteStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  vacanteStatusText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 3,
  },
  vacanteDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  vacanteDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  vacanteDetailText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  vacanteSkills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  vacanteSkillTag: {
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  vacanteSkillText: {
    color: '#818CF8',
    fontSize: 11,
  },
  applyButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  applyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 6,
  },
  // Modal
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
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  modalStatusText: {
    fontSize: 11,
    fontWeight: '600',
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
  modalActionSecondary: {
    backgroundColor: '#334155',
  },
  modalActionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
});