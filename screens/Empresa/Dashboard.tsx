// screens/Empresa/Dashboard.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface StatItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  color: string;
  trend?: string;
  trendUp?: boolean;
}

const StatItem: React.FC<StatItemProps> = ({ 
  icon, 
  label, 
  value, 
  color, 
  trend, 
  trendUp 
}) => (
  <View style={styles.statCard}>
    <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <View style={styles.statFooter}>
      <Text style={styles.statLabel}>{label}</Text>
      {trend && (
        <View style={styles.trendContainer}>
          <Ionicons 
            name={trendUp ? 'arrow-up-outline' : 'arrow-down-outline'} 
            size={12} 
            color={trendUp ? '#34D399' : '#EF4444'} 
          />
          <Text style={[styles.trendText, { color: trendUp ? '#34D399' : '#EF4444' }]}>
            {trend}
          </Text>
        </View>
      )}
    </View>
  </View>
);

interface VacanteItemProps {
  title: string;
  department: string;
  applicants: number;
  status: 'Activa' | 'Pausada' | 'Cerrada';
  date: string;
}

const VacanteItem: React.FC<VacanteItemProps> = ({
  title,
  department,
  applicants,
  status,
  date,
}) => {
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
    <View style={styles.vacanteItem}>
      <View style={styles.vacanteLeft}>
        <Text style={styles.vacanteTitle}>{title}</Text>
        <View style={styles.vacanteMeta}>
          <View style={styles.vacanteDepartment}>
            <Ionicons name="business-outline" size={12} color="#64748B" />
            <Text style={styles.vacanteDepartmentText}>{department}</Text>
          </View>
          <View style={styles.vacanteApplicants}>
            <Ionicons name="people-outline" size={12} color="#64748B" />
            <Text style={styles.vacanteApplicantsText}>{applicants} candidatos</Text>
          </View>
        </View>
      </View>
      <View style={styles.vacanteRight}>
        <View style={[styles.vacanteStatus, { backgroundColor: getStatusColor(status) + '20' }]}>
          <Ionicons name={getStatusIcon(status)} size={10} color={getStatusColor(status)} />
          <Text style={[styles.vacanteStatusText, { color: getStatusColor(status) }]}>
            {status}
          </Text>
        </View>
        <Text style={styles.vacanteDate}>{date}</Text>
      </View>
    </View>
  );
};

interface CandidatoItemProps {
  name: string;
  position: string;
  status: 'Pendiente' | 'Revisado' | 'Entrevista' | 'Rechazado' | 'Contratado';
  match: number;
  avatar: string;
}

const CandidatoItem: React.FC<CandidatoItemProps> = ({
  name,
  position,
  status,
  match,
  avatar,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pendiente': return '#F59E0B';
      case 'Revisado': return '#8B5CF6';
      case 'Entrevista': return '#4F46E5';
      case 'Rechazado': return '#EF4444';
      case 'Contratado': return '#34D399';
      default: return '#64748B';
    }
  };

  const getMatchColor = (match: number) => {
    if (match >= 80) return '#34D399';
    if (match >= 60) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <View style={styles.candidatoItem}>
      <View style={styles.candidatoLeft}>
        <LinearGradient
          colors={['#4F46E5', '#7C3AED']}
          style={styles.candidatoAvatar}
        >
          <Text style={styles.candidatoAvatarText}>{avatar}</Text>
        </LinearGradient>
        <View style={styles.candidatoInfo}>
          <Text style={styles.candidatoName}>{name}</Text>
          <Text style={styles.candidatoPosition}>{position}</Text>
        </View>
      </View>
      <View style={styles.candidatoRight}>
        <View style={styles.candidatoMatchContainer}>
          <Text style={[styles.candidatoMatchText, { color: getMatchColor(match) }]}>
            {match}%
          </Text>
          <View style={styles.candidatoMatchBar}>
            <View 
              style={[
                styles.candidatoMatchFill, 
                { width: `${match}%`, backgroundColor: getMatchColor(match) }
              ]} 
            />
          </View>
        </View>
        <View style={[styles.candidatoStatus, { backgroundColor: getStatusColor(status) + '20' }]}>
          <Text style={[styles.candidatoStatusText, { color: getStatusColor(status) }]}>
            {status}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default function DashboardEmpresa({ navigation }: any) {
  const [notificationsVisible, setNotificationsVisible] = useState(false);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const stats = [
    { 
      icon: 'briefcase-outline' as const, 
      label: 'Vacantes Activas', 
      value: 8, 
      color: '#4F46E5',
      trend: '+2',
      trendUp: true,
    },
    { 
      icon: 'people-outline' as const, 
      label: 'Candidatos Totales', 
      value: 156, 
      color: '#8B5CF6',
      trend: '+12%',
      trendUp: true,
    },
    { 
      icon: 'calendar-outline' as const, 
      label: 'Entrevistas Hoy', 
      value: 5, 
      color: '#EC4899',
      trend: '-1',
      trendUp: false,
    },
    { 
      icon: 'checkmark-circle-outline' as const, 
      label: 'Contrataciones', 
      value: 3, 
      color: '#34D399',
      trend: '+1',
      trendUp: true,
    },
  ];

  const vacantes = [
    { title: 'Senior React Native Developer', department: 'Tecnología', applicants: 24, status: 'Activa' as const, date: 'Hace 2 días' },
    { title: 'Product Designer', department: 'Diseño', applicants: 18, status: 'Activa' as const, date: 'Hace 4 días' },
    { title: 'DevOps Engineer', department: 'Tecnología', applicants: 12, status: 'Pausada' as const, date: 'Hace 1 semana' },
    { title: 'Marketing Manager', department: 'Marketing', applicants: 9, status: 'Cerrada' as const, date: 'Hace 2 semanas' },
  ];

  const candidatos = [
    { name: 'Ana Martínez', position: 'Senior React Native Developer', status: 'Entrevista' as const, match: 92, avatar: 'AM' },
    { name: 'Carlos Ruiz', position: 'Product Designer', status: 'Revisado' as const, match: 85, avatar: 'CR' },
    { name: 'Laura Gómez', position: 'DevOps Engineer', status: 'Pendiente' as const, match: 78, avatar: 'LG' },
    { name: 'Miguel Torres', position: 'Marketing Manager', status: 'Contratado' as const, match: 95, avatar: 'MT' },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Salir', onPress: () => navigation.replace('Login'), style: 'destructive' },
      ]
    );
  };

  const unreadCount = 7;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      
      <LinearGradient
        colors={['#0F172A', '#1E293B']}
        style={styles.gradientBackground}
      >
        <Animated.View 
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* HEADER */}
            <View style={styles.header}>
              <View>
                <Text style={styles.greeting}>Hola, TechCorp</Text>
                <Text style={styles.subGreeting}>Gestiona tus procesos de reclutamiento</Text>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity 
                  style={styles.notificationButton}
                  onPress={() => setNotificationsVisible(true)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="notifications-outline" size={24} color="#F8FAFC" />
                  {unreadCount > 0 && (
                    <View style={styles.notificationBadge}>
                      <Text style={styles.badgeText}>{unreadCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.profileButton}
                  onPress={() => navigation.navigate('PerfilEmpresa')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="person-circle-outline" size={28} color="#F8FAFC" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.logoutButton}
                  onPress={handleLogout}
                  activeOpacity={0.7}
                >
                  <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>

            {/* ESTADÍSTICAS */}
            <View style={styles.statsGrid}>
              {stats.map((stat, index) => (
                <StatItem key={index} {...stat} />
              ))}
            </View>

            {/* ACCIONES RÁPIDAS */}
            <View style={styles.quickActions}>
              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={() => navigation.navigate('CrearVacante')}  // ✅ Nueva Vacante → CrearVacante
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#4F46E5', '#7C3AED']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="add-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Nueva Vacante</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={() => navigation.navigate('BuscarTalento')}  
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#6D28D9']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="search-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Buscar Talento</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={() => navigation.navigate('Reportes')}  
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#34D399', '#059669']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="stats-chart-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Reportes</Text>
              </TouchableOpacity>
            </View>

            {/* PERFIL DE EMPRESA */}
            <TouchableOpacity 
              style={styles.profileCard}
              onPress={() => navigation.navigate('PerfilEmpresa')} 
              activeOpacity={0.7}
            >
              <View style={styles.profileInfo}>
                <LinearGradient
                  colors={['#4F46E5', '#7C3AED']}
                  style={styles.profileAvatar}
                >
                  <Text style={styles.profileAvatarText}>TC</Text>
                </LinearGradient>
                <View style={styles.profileText}>
                  <Text style={styles.profileName}>TechCorp Solutions</Text>
                  <Text style={styles.profileTitle}>Empresa Tecnológica</Text>
                </View>
              </View>
              <View style={styles.profileArrow}>
                <Ionicons name="chevron-forward-outline" size={20} color="#64748B" />
              </View>
            </TouchableOpacity>

            {/* VACANTES ACTIVAS */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Vacantes Activas</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Vacantes')}>  
                  <Text style={styles.seeAllText}>Ver todas</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.vacantesList}>
                {vacantes.map((vacante, index) => (
                  <VacanteItem key={index} {...vacante} />
                ))}
              </View>
            </View>

            {/* CANDIDATOS DESTACADOS */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Candidatos Destacados</Text>
                <TouchableOpacity onPress={() => navigation.navigate('CandidatosEmpresa')}>  
                  <Text style={styles.seeAllText}>Ver todos</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.candidatosList}>
                {candidatos.map((candidato, index) => (
                  <CandidatoItem key={index} {...candidato} />
                ))}
              </View>
            </View>

            {/* BOTÓN DE SALIR */}
            <TouchableOpacity 
              style={styles.logoutButtonLarge}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <Ionicons name="log-out-outline" size={20} color="#EF4444" />
              <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
            </TouchableOpacity>

            <View style={{ height: 20 }} />
          </ScrollView>
        </Animated.View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  gradientBackground: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F8FAFC',
    letterSpacing: -0.5,
  },
  subGreeting: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 2,
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
    marginRight: 4,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 2,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#0F172A',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  profileButton: {
    padding: 4,
    marginRight: 4,
  },
  logoutButton: {
    padding: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 10,
    marginLeft: 4,
  },
  // Stats
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  statFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '500',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 2,
  },
  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  quickActionButton: {
    alignItems: 'center',
    flex: 1,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  quickActionText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
    textAlign: 'center',
  },
  // Profile Card
  profileCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  profileText: {
    marginLeft: 12,
    flex: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  profileTitle: {
    fontSize: 13,
    color: '#94A3B8',
  },
  profileArrow: {
    padding: 4,
  },
  // Sections
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#818CF8',
  },
  // Vacantes
  vacantesList: {
    marginBottom: 8,
  },
  vacanteItem: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  vacanteLeft: {
    flex: 1,
  },
  vacanteTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  vacanteMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vacanteDepartment: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  vacanteDepartmentText: {
    fontSize: 13,
    color: '#94A3B8',
    marginLeft: 4,
  },
  vacanteApplicants: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vacanteApplicantsText: {
    fontSize: 12,
    color: '#94A3B8',
    marginLeft: 4,
  },
  vacanteRight: {
    alignItems: 'flex-end',
  },
  vacanteStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  vacanteStatusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  vacanteDate: {
    fontSize: 12,
    color: '#64748B',
  },
  // Candidatos
  candidatosList: {
    marginBottom: 8,
  },
  candidatoItem: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  candidatoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  candidatoAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  candidatoAvatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  candidatoInfo: {
    flex: 1,
  },
  candidatoName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  candidatoPosition: {
    fontSize: 13,
    color: '#94A3B8',
  },
  candidatoRight: {
    alignItems: 'flex-end',
  },
  candidatoMatchContainer: {
    alignItems: 'flex-end',
    marginBottom: 6,
  },
  candidatoMatchText: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  candidatoMatchBar: {
    width: 60,
    height: 4,
    backgroundColor: '#334155',
    borderRadius: 2,
    overflow: 'hidden',
  },
  candidatoMatchFill: {
    height: '100%',
    borderRadius: 2,
  },
  candidatoStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  candidatoStatusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  // Logout
  logoutButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
});