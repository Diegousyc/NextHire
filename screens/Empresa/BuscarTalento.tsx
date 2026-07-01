// screens/Empresa/Candidatos.tsx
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
import { getCandidatos, Candidato } from '../../services/CandidatoStorage';

const { width } = Dimensions.get('window');

export default function BuscarTalento({ navigation }: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCandidato, setSelectedCandidato] = useState<Candidato | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const statusFilters = ['Todos', 'Activo', 'Inactivo', 'Suspendido'];

  useFocusEffect(
    useCallback(() => {
      loadCandidatos();
    }, [])
  );

  const loadCandidatos = async () => {
    setLoading(true);
    try {
      const data = await getCandidatos();
      setCandidatos(data);
      console.log('📊 Candidatos cargados:', data.length);
    } catch (error) {
      console.error('Error cargando candidatos:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCandidatos();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Activo': return '#34D399';
      case 'Inactivo': return '#F59E0B';
      case 'Suspendido': return '#EF4444';
      default: return '#64748B';
    }
  };

  const getMatchColor = (match: number) => {
    if (match >= 80) return '#34D399';
    if (match >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getMatchLabel = (match: number) => {
    if (match >= 80) return 'Alta coincidencia';
    if (match >= 60) return 'Buena coincidencia';
    return 'Baja coincidencia';
  };

  const filteredCandidatos = candidatos.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        c.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        c.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus ? c.status === filterStatus : true;
    return matchSearch && matchStatus;
  });

  const handleCandidatoPress = (candidato: Candidato) => {
    setSelectedCandidato(candidato);
    setModalVisible(true);
  };

  const handleContactar = (candidato: Candidato) => {
    Alert.alert(
      'Contactar Candidato',
      `¿Deseas contactar a ${candidato.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Contactar', 
          onPress: () => Alert.alert('✅', `Solicitud enviada a ${candidato.name}`) 
        },
      ]
    );
  };

  const renderModal = () => {
    if (!selectedCandidato) return null;

    const skills = Array.isArray(selectedCandidato.skills) ? selectedCandidato.skills : [];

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
              <Text style={styles.modalTitle}>Perfil del Candidato</Text>
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close-outline" size={24} color="#F8FAFC" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalAvatarContainer}>
                <LinearGradient
                  colors={['#4F46E5', '#7C3AED']}
                  style={styles.modalAvatar}
                >
                  <Text style={styles.modalAvatarText}>{selectedCandidato.avatar}</Text>
                </LinearGradient>
                <Text style={styles.modalName}>{selectedCandidato.name}</Text>
                <Text style={styles.modalPosition}>{selectedCandidato.position}</Text>
                <View style={styles.modalBadgeRow}>
                  <View style={[styles.modalStatus, { backgroundColor: getStatusColor(selectedCandidato.status) + '20' }]}>
                    <Text style={[styles.modalStatusText, { color: getStatusColor(selectedCandidato.status) }]}>
                      {selectedCandidato.status}
                    </Text>
                  </View>
                  <View style={[styles.modalMatchBadge, { backgroundColor: getMatchColor(selectedCandidato.match) + '20' }]}>
                    <Text style={[styles.modalMatchBadgeText, { color: getMatchColor(selectedCandidato.match) }]}>
                      {getMatchLabel(selectedCandidato.match)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.modalSection}>
                <View style={styles.modalSectionHeader}>
                  <Ionicons name="stats-chart-outline" size={18} color="#818CF8" />
                  <Text style={styles.modalSectionTitle}>Coincidencia</Text>
                </View>
                <View style={styles.modalMatchContainer}>
                  <View style={[styles.modalMatchCircle, { borderColor: getMatchColor(selectedCandidato.match) }]}>
                    <Text style={[styles.modalMatchText, { color: getMatchColor(selectedCandidato.match) }]}>
                      {selectedCandidato.match}%
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.modalSection}>
                <View style={styles.modalSectionHeader}>
                  <Ionicons name="call-outline" size={18} color="#818CF8" />
                  <Text style={styles.modalSectionTitle}>Información de Contacto</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Ionicons name="mail-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                  <Text style={styles.modalInfoText}>{selectedCandidato.email}</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Ionicons name="call-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                  <Text style={styles.modalInfoText}>{selectedCandidato.phone}</Text>
                </View>
                {selectedCandidato.location && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="location-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>{selectedCandidato.location}</Text>
                  </View>
                )}
                {selectedCandidato.analyzedAt && (
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="calendar-outline" size={18} color="#64748B" style={styles.modalInfoIcon} />
                    <Text style={styles.modalInfoText}>Analizado: {new Date(selectedCandidato.analyzedAt).toLocaleDateString()}</Text>
                  </View>
                )}
              </View>

              {skills.length > 0 && (
                <View style={styles.modalSection}>
                  <View style={styles.modalSectionHeader}>
                    <Ionicons name="construct-outline" size={18} color="#818CF8" />
                    <Text style={styles.modalSectionTitle}>Habilidades</Text>
                  </View>
                  <View style={styles.modalSkillsContainer}>
                    {skills.map((skill, index) => (
                      <View key={index} style={styles.modalSkillTag}>
                        <Ionicons name="checkmark-circle-outline" size={12} color="#818CF8" />
                        <Text style={styles.modalSkillTagText}>{skill}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {selectedCandidato.experience && (
                <View style={styles.modalSection}>
                  <View style={styles.modalSectionHeader}>
                    <Ionicons name="briefcase-outline" size={18} color="#818CF8" />
                    <Text style={styles.modalSectionTitle}>Experiencia</Text>
                  </View>
                  <Text style={styles.modalInfoText}>{selectedCandidato.experience}</Text>
                </View>
              )}

              {selectedCandidato.education && (
                <View style={styles.modalSection}>
                  <View style={styles.modalSectionHeader}>
                    <Ionicons name="school-outline" size={18} color="#818CF8" />
                    <Text style={styles.modalSectionTitle}>Educación</Text>
                  </View>
                  <Text style={styles.modalInfoText}>{selectedCandidato.education}</Text>
                </View>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalActionButton, styles.modalActionPrimary]}
                  onPress={() => handleContactar(selectedCandidato)}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.modalActionText}>Contactar</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalActionButton, styles.modalActionSecondary]}
                  onPress={() => {
                    setModalVisible(false);
                    Alert.alert('📄', `Descargando CV de ${selectedCandidato.name}`);
                  }}
                >
                  <Ionicons name="download-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.modalActionText}>Descargar CV</Text>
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
          <Text style={styles.loadingText}>Buscando talento...</Text>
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
          <Text style={styles.headerTitle}>Buscar Talento</Text>
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setFilterStatus(null)}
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
            placeholder="Buscar por nombre, puesto o email..."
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

        {/* Filtros de estado */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filtersContainer}
          contentContainerStyle={styles.filtersContent}
        >
          {statusFilters.map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterChip,
                (filterStatus === status || (status === 'Todos' && !filterStatus)) && styles.filterChipActive,
              ]}
              onPress={() => setFilterStatus(status === 'Todos' ? null : status)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  (filterStatus === status || (status === 'Todos' && !filterStatus)) && styles.filterChipTextActive,
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Contador de resultados */}
        <View style={styles.counterContainer}>
          <Text style={styles.counterText}>
            {filteredCandidatos.length} {filteredCandidatos.length === 1 ? 'candidato' : 'candidatos'} encontrados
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
          {filteredCandidatos.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={64} color="#334155" />
              <Text style={styles.emptyTitle}>
                {searchTerm.length > 0 ? 'No hay resultados' : 'No hay candidatos disponibles'}
              </Text>
              <Text style={styles.emptyText}>
                {searchTerm.length > 0 
                  ? 'Prueba con otro término de búsqueda' 
                  : 'Los candidatos aparecerán aquí cuando sean analizados'}
              </Text>
            </View>
          ) : (
            filteredCandidatos.map((candidato) => (
              <TouchableOpacity 
                key={candidato.id} 
                style={styles.card} 
                activeOpacity={0.7}
                onPress={() => handleCandidatoPress(candidato)}
              >
                <View style={styles.cardHeader}>
                  <LinearGradient
                    colors={['#4F46E5', '#7C3AED']}
                    style={styles.avatar}
                  >
                    <Text style={styles.avatarText}>{candidato.avatar}</Text>
                  </LinearGradient>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardName}>{candidato.name}</Text>
                    <Text style={styles.cardPosition}>{candidato.position}</Text>
                  </View>
                  <View style={[styles.matchBadge, { backgroundColor: getMatchColor(candidato.match) + '20' }]}>
                    <Text style={[styles.matchText, { color: getMatchColor(candidato.match) }]}>
                      {candidato.match}%
                    </Text>
                  </View>
                </View>
                <View style={styles.cardFooter}>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(candidato.status) + '20' }]}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(candidato.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(candidato.status) }]}>
                      {candidato.status}
                    </Text>
                  </View>
                  <View style={styles.cardEmailContainer}>
                    <Ionicons name="mail-outline" size={14} color="#64748B" />
                    <Text style={styles.cardEmail}>{candidato.email}</Text>
                  </View>
                </View>
                {candidato.skills && candidato.skills.length > 0 && (
                  <View style={styles.cardSkills}>
                    {candidato.skills.slice(0, 3).map((skill, index) => (
                      <View key={index} style={styles.cardSkillTag}>
                        <Text style={styles.cardSkillText}>{skill}</Text>
                      </View>
                    ))}
                    {candidato.skills.length > 3 && (
                      <View style={styles.cardSkillTag}>
                        <Text style={styles.cardSkillText}>+{candidato.skills.length - 3}</Text>
                      </View>
                    )}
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
  cardPosition: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  matchBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  matchText: {
    fontSize: 13,
    fontWeight: '700',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardEmailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  cardEmail: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  cardSkills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(51, 65, 85, 0.5)',
  },
  cardSkillTag: {
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  cardSkillText: {
    color: '#818CF8',
    fontSize: 11,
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
  modalBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  modalStatus: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  modalStatusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalMatchBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
  },
  modalMatchBadgeText: {
    fontSize: 12,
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
  modalMatchContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  modalMatchCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalMatchText: {
    fontSize: 28,
    fontWeight: '700',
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