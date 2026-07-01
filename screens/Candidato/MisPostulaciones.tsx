// screens/Candidato/MisPostulaciones.tsx
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { getVacantes, Vacante } from '../../services/VacanteStorage';

interface Postulacion {
  id: string;
  empresa: string;
  puesto: string;
  ubicacion: string;
  fecha: string;
  estado: 'Pendiente' | 'Revisión' | 'Entrevista' | 'Rechazado' | 'Oferta';
  logo: string;
  color: string;
}

const PostulacionItem: React.FC<{ postulacion: Postulacion; onPress?: () => void }> = ({ 
  postulacion, 
  onPress 
}) => {
  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'Pendiente': return '#F59E0B';
      case 'Revisión': return '#8B5CF6';
      case 'Entrevista': return '#4F46E5';
      case 'Rechazado': return '#EF4444';
      case 'Oferta': return '#34D399';
      default: return '#64748B';
    }
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'Pendiente': return 'time-outline';
      case 'Revisión': return 'search-outline';
      case 'Entrevista': return 'calendar-outline';
      case 'Rechazado': return 'close-circle-outline';
      case 'Oferta': return 'checkmark-circle-outline';
      default: return 'ellipse-outline';
    }
  };

  return (
    <TouchableOpacity style={styles.postulacionCard} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.postulacionHeader}>
        <View style={styles.postulacionEmpresa}>
          <View style={[styles.logoContainer, { backgroundColor: postulacion.color + '20' }]}>
            <Text style={[styles.logoText, { color: postulacion.color }]}>{postulacion.logo}</Text>
          </View>
          <View>
            <Text style={styles.postulacionEmpresaNombre}>{postulacion.empresa}</Text>
            <Text style={styles.postulacionPuesto}>{postulacion.puesto}</Text>
          </View>
        </View>
        <View style={[styles.estadoBadge, { backgroundColor: getStatusColor(postulacion.estado) + '20' }]}>
          <Ionicons name={getStatusIcon(postulacion.estado)} size={12} color={getStatusColor(postulacion.estado)} />
          <Text style={[styles.estadoText, { color: getStatusColor(postulacion.estado) }]}>
            {postulacion.estado}
          </Text>
        </View>
      </View>

      <View style={styles.postulacionFooter}>
        <View style={styles.postulacionDetalle}>
          <Ionicons name="location-outline" size={14} color="#64748B" />
          <Text style={styles.postulacionDetalleText}>{postulacion.ubicacion}</Text>
        </View>
        <View style={styles.postulacionDetalle}>
          <Ionicons name="calendar-outline" size={14} color="#64748B" />
          <Text style={styles.postulacionDetalleText}>{postulacion.fecha}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function MisPostulaciones({ navigation }: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Datos de ejemplo - En producción vendrían de AsyncStorage
  const postulaciones: Postulacion[] = [
    {
      id: '1',
      empresa: 'Google',
      puesto: 'Senior React Native Developer',
      ubicacion: 'Remoto',
      fecha: '15 Ene 2026',
      estado: 'Entrevista',
      logo: 'G',
      color: '#4F46E5',
    },
    {
      id: '2',
      empresa: 'Meta',
      puesto: 'Product Designer',
      ubicacion: 'Ciudad de México',
      fecha: '10 Ene 2026',
      estado: 'Revisión',
      logo: 'M',
      color: '#8B5CF6',
    },
    {
      id: '3',
      empresa: 'Microsoft',
      puesto: 'Software Engineer',
      ubicacion: 'Guadalajara',
      fecha: '28 Dic 2025',
      estado: 'Oferta',
      logo: 'M',
      color: '#34D399',
    },
    {
      id: '4',
      empresa: 'Netflix',
      puesto: 'UI/UX Designer',
      ubicacion: 'Remoto',
      fecha: '20 Dic 2025',
      estado: 'Pendiente',
      logo: 'N',
      color: '#EC4899',
    },
    {
      id: '5',
      empresa: 'Apple',
      puesto: 'iOS Developer',
      ubicacion: 'Monterrey',
      fecha: '15 Dic 2025',
      estado: 'Revisión',
      logo: 'A',
      color: '#64748B',
    },
    {
      id: '6',
      empresa: 'Amazon',
      puesto: 'Frontend Engineer',
      ubicacion: 'Remoto',
      fecha: '5 Ene 2026',
      estado: 'Rechazado',
      logo: 'A',
      color: '#EF4444',
    },
    {
      id: '7',
      empresa: 'Tesla',
      puesto: 'Full Stack Developer',
      ubicacion: 'Austin, Texas',
      fecha: '8 Ene 2026',
      estado: 'Entrevista',
      logo: 'T',
      color: '#DC2626',
    },
    {
      id: '8',
      empresa: 'Spotify',
      puesto: 'Mobile Engineer',
      ubicacion: 'Remoto',
      fecha: '3 Ene 2026',
      estado: 'Pendiente',
      logo: 'S',
      color: '#1ED760',
    },
    {
      id: '9',
      empresa: 'Uber',
      puesto: 'Backend Developer',
      ubicacion: 'Ciudad de México',
      fecha: '1 Ene 2026',
      estado: 'Revisión',
      logo: 'U',
      color: '#000000',
    },
    {
      id: '10',
      empresa: 'Airbnb',
      puesto: 'Frontend Engineer',
      ubicacion: 'Remoto',
      fecha: '28 Dic 2025',
      estado: 'Oferta',
      logo: 'A',
      color: '#FF5A5F',
    },
    {
      id: '11',
      empresa: 'Oracle',
      puesto: 'Java Developer',
      ubicacion: 'Guadalajara',
      fecha: '20 Dic 2025',
      estado: 'Rechazado',
      logo: 'O',
      color: '#F80000',
    },
    {
      id: '12',
      empresa: 'IBM',
      puesto: 'Data Scientist',
      ubicacion: 'Remoto',
      fecha: '15 Dic 2025',
      estado: 'Pendiente',
      logo: 'I',
      color: '#006699',
    },
    {
      id: '13',
      empresa: 'Salesforce',
      puesto: 'Cloud Engineer',
      ubicacion: 'Monterrey',
      fecha: '10 Dic 2025',
      estado: 'Revisión',
      logo: 'S',
      color: '#00A1E0',
    },
    {
      id: '14',
      empresa: 'Twitter',
      puesto: 'React Developer',
      ubicacion: 'Remoto',
      fecha: '5 Dic 2025',
      estado: 'Rechazado',
      logo: 'T',
      color: '#1DA1F2',
    },
    {
      id: '15',
      empresa: 'Adobe',
      puesto: 'Creative Cloud Developer',
      ubicacion: 'Ciudad de México',
      fecha: '1 Dic 2025',
      estado: 'Entrevista',
      logo: 'A',
      color: '#FF0000',
    },
  ];

  const estados = ['Todos', 'Pendiente', 'Revisión', 'Entrevista', 'Rechazado', 'Oferta'];

  const postulacionesFiltradas = postulaciones.filter((p) => {
    const matchSearch = p.empresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        p.puesto.toLowerCase().includes(searchTerm.toLowerCase());
    const matchEstado = filterEstado ? p.estado === filterEstado : true;
    return matchSearch && matchEstado;
  });

  const contarPorEstado = (estado: string) => {
    if (estado === 'Todos') return postulaciones.length;
    return postulaciones.filter((p) => p.estado === estado).length;
  };

  const totalPostulaciones = postulaciones.length;
  const activas = postulaciones.filter(p => p.estado !== 'Rechazado').length;
  const ofertas = postulaciones.filter(p => p.estado === 'Oferta').length;
  const entrevistas = postulaciones.filter(p => p.estado === 'Entrevista').length;

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handlePostulacionPress = (postulacion: Postulacion) => {
    Alert.alert(
      'Detalle de Postulación',
      `📋 ${postulacion.puesto}\n🏢 ${postulacion.empresa}\n📍 ${postulacion.ubicacion}\n📊 Estado: ${postulacion.estado}`,
      [
        { text: 'Cerrar', style: 'cancel' },
        { text: 'Ver detalles', onPress: () => navigation.navigate('DetallePostulacion', { postulacion }) },
      ]
    );
  };

  const volverAlDashboard = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      
      {/* Header con botón de regreso */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={volverAlDashboard}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back-outline" size={24} color="#F8FAFC" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mis Postulaciones</Text>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setFilterEstado(null)}
          activeOpacity={0.7}
        >
          <Ionicons name="options-outline" size={24} color="#818CF8" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#4F46E5"
            colors={['#4F46E5']}
          />
        }
      >
        {/* Resumen rápido */}
        <View style={styles.resumenContainer}>
          <LinearGradient
            colors={['#1E293B', '#0F172A']}
            style={styles.resumenGradient}
          >
            <View style={styles.resumenItem}>
              <Text style={styles.resumenNumero}>{totalPostulaciones}</Text>
              <Text style={styles.resumenLabel}>Total</Text>
            </View>
            <View style={styles.resumenDivider} />
            <View style={styles.resumenItem}>
              <Text style={[styles.resumenNumero, { color: '#34D399' }]}>{activas}</Text>
              <Text style={styles.resumenLabel}>Activas</Text>
            </View>
            <View style={styles.resumenDivider} />
            <View style={styles.resumenItem}>
              <Text style={[styles.resumenNumero, { color: '#4F46E5' }]}>{entrevistas}</Text>
              <Text style={styles.resumenLabel}>Entrevistas</Text>
            </View>
            <View style={styles.resumenDivider} />
            <View style={styles.resumenItem}>
              <Text style={[styles.resumenNumero, { color: '#34D399' }]}>{ofertas}</Text>
              <Text style={styles.resumenLabel}>Ofertas</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Barra de búsqueda */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#64748B" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por empresa o puesto..."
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
          style={styles.filtrosContainer}
          contentContainerStyle={styles.filtrosContent}
        >
          {estados.map((estado) => (
            <TouchableOpacity
              key={estado}
              style={[
                styles.filtroButton,
                filterEstado === estado || (estado === 'Todos' && !filterEstado)
                  ? styles.filtroActivo
                  : styles.filtroInactivo,
              ]}
              onPress={() => setFilterEstado(estado === 'Todos' ? null : estado)}
            >
              <Text
                style={[
                  styles.filtroText,
                  filterEstado === estado || (estado === 'Todos' && !filterEstado)
                    ? styles.filtroTextActivo
                    : styles.filtroTextInactivo,
                ]}
              >
                {estado} ({contarPorEstado(estado)})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Contador de resultados */}
        <Text style={styles.resultadosTexto}>
          Mostrando {postulacionesFiltradas.length} de {postulaciones.length} postulaciones
        </Text>

        {/* Lista de postulaciones */}
        {postulacionesFiltradas.length > 0 ? (
          <View style={styles.postulacionesList}>
            {postulacionesFiltradas.map((postulacion) => (
              <PostulacionItem 
                key={postulacion.id} 
                postulacion={postulacion}
                onPress={() => handlePostulacionPress(postulacion)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#334155" />
            <Text style={styles.emptyTitle}>No hay postulaciones</Text>
            <Text style={styles.emptyText}>
              {searchTerm.length > 0 
                ? 'No encontramos postulaciones que coincidan con tu búsqueda.'
                : 'Aún no tienes postulaciones. Comienza a buscar oportunidades.'}
            </Text>
            {searchTerm.length > 0 && (
              <TouchableOpacity 
                style={styles.clearSearchButton}
                onPress={() => setSearchTerm('')}
              >
                <Text style={styles.clearSearchText}>Limpiar búsqueda</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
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
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  // Resumen
  resumenContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  resumenGradient: {
    flexDirection: 'row',
    padding: 16,
    justifyContent: 'space-around',
  },
  resumenItem: {
    alignItems: 'center',
  },
  resumenNumero: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  resumenLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  resumenDivider: {
    width: 1,
    backgroundColor: '#334155',
  },
  // Búsqueda
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#F8FAFC',
  },
  // Filtros
  filtrosContainer: {
    marginBottom: 12,
  },
  filtrosContent: {
    paddingVertical: 4,
  },
  filtroButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  filtroActivo: {
    backgroundColor: 'rgba(79, 70, 229, 0.2)',
    borderColor: '#4F46E5',
  },
  filtroInactivo: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
  },
  filtroText: {
    fontSize: 13,
    fontWeight: '500',
  },
  filtroTextActivo: {
    color: '#818CF8',
  },
  filtroTextInactivo: {
    color: '#94A3B8',
  },
  resultadosTexto: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 12,
  },
  // Lista
  postulacionesList: {
    marginBottom: 8,
  },
  postulacionCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  postulacionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  postulacionEmpresa: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700',
  },
  postulacionEmpresaNombre: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  postulacionPuesto: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  estadoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  estadoText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  postulacionFooter: {
    flexDirection: 'row',
  },
  postulacionDetalle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  postulacionDetalleText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  // Empty
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
  },
  clearSearchButton: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    borderRadius: 20,
  },
  clearSearchText: {
    color: '#818CF8',
    fontSize: 14,
    fontWeight: '500',
  },
});