// screens/Candidato/Dashboard.tsx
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
  onPress?: () => void;
}

const StatItem: React.FC<StatItemProps> = ({ 
  icon, 
  label, 
  value, 
  color, 
  trend, 
  trendUp,
  onPress 
}) => (
  <TouchableOpacity style={styles.statCard} onPress={onPress} activeOpacity={0.7}>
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
  </TouchableOpacity>
);

interface ActivityItemProps {
  company: string;
  position: string;
  status: string;
  date: string;
  onPress?: () => void;
}

const ActivityItem: React.FC<ActivityItemProps> = ({
  company,
  position,
  status,
  date,
  onPress,
}) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'entrevista':
        return '#4F46E5';
      case 'revisión':
        return '#F59E0B';
      case 'rechazado':
        return '#EF4444';
      case 'oferta':
        return '#34D399';
      default:
        return '#64748B';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'entrevista':
        return 'calendar-outline';
      case 'revisión':
        return 'search-outline';
      case 'rechazado':
        return 'close-circle-outline';
      case 'oferta':
        return 'checkmark-circle-outline';
      default:
        return 'ellipse-outline';
    }
  };

  return (
    <TouchableOpacity style={styles.activityItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.activityLeft}>
        <Text style={styles.activityCompany}>{company}</Text>
        <Text style={styles.activityPosition}>{position}</Text>
      </View>
      <View style={styles.activityRight}>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) + '20' }]}>
          <Ionicons name={getStatusIcon(status)} size={10} color={getStatusColor(status)} />
          <Text style={[styles.statusText, { color: getStatusColor(status) }]}>
            {status}
          </Text>
        </View>
        <Text style={styles.activityDate}>{date}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default function DashboardCandidato({ navigation }: any) {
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
      icon: 'document-text-outline' as const, 
      label: 'Postulaciones', 
      value: 12, 
      color: '#4F46E5',
      trend: '+2',
      trendUp: true,
      onPress: () => navigation.navigate('MisPostulaciones'),
    },
    { 
      icon: 'eye-outline' as const, 
      label: 'Vistas de perfil', 
      value: 45, 
      color: '#8B5CF6',
      trend: '+8',
      trendUp: true,
    },
    { 
      icon: 'chatbubbles-outline' as const, 
      label: 'Mensajes', 
      value: 3, 
      color: '#EC4899',
      trend: '+1',
      trendUp: true,
    },
    { 
      icon: 'calendar-outline' as const, 
      label: 'Entrevistas', 
      value: 2, 
      color: '#34D399',
      trend: '0',
      trendUp: false,
    },
  ];

  const recentActivities = [
    { company: 'Google', position: 'Senior React Native Dev', status: 'Entrevista', date: 'Hoy' },
    { company: 'Meta', position: 'Product Designer', status: 'Revisión', date: 'Ayer' },
    { company: 'Amazon', position: 'Frontend Engineer', status: 'Rechazado', date: 'Hace 2 días' },
    { company: 'Microsoft', position: 'Software Engineer', status: 'Oferta', date: 'Hace 5 días' },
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

  const irAMisPostulaciones = () => {
    navigation.navigate('MisPostulaciones');
  };

  const irAPerfil = () => {
    navigation.navigate('Perfil');
  };

  const irABuscarVacantes = () => {
    navigation.navigate('BuscarVacantes');  // ✅ CORREGIDO - Navega a BuscarVacantes
  };

  const unreadCount = 3;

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
                <Text style={styles.greeting}>Hola, Diego Contreras</Text>
                <Text style={styles.subGreeting}>Buenos días, listo para tu próximo desafío</Text>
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
                <StatItem 
                  key={index}
                  icon={stat.icon}
                  label={stat.label}
                  value={stat.value}
                  color={stat.color}
                  trend={stat.trend}
                  trendUp={stat.trendUp}
                  onPress={stat.onPress}
                />
              ))}
            </View>

            {/* ACCIONES RÁPIDAS */}
            <View style={styles.quickActions}>
              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={irAMisPostulaciones}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#4F46E5', '#7C3AED']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="document-text-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Mis Postulaciones</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={irAPerfil}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#6D28D9']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="person-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Mi Perfil</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={irABuscarVacantes}  // ✅ CORREGIDO
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#EC4899', '#BE185D']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="search-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Buscar Vacantes</Text>
              </TouchableOpacity>
            </View>

            {/* PERFIL */}
            <TouchableOpacity 
              style={styles.profileCard}
              onPress={irAPerfil}
              activeOpacity={0.7}
            >
              <View style={styles.profileInfo}>
                <LinearGradient
                  colors={['#4F46E5', '#7C3AED']}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>DC</Text>
                </LinearGradient>
                <View style={styles.profileText}>
                  <Text style={styles.profileName}>Diego Contreras</Text>
                  <Text style={styles.profileTitle}>Senior React Native Developer</Text>
                </View>
              </View>
              <View style={styles.profileArrow}>
                <Ionicons name="chevron-forward-outline" size={20} color="#64748B" />
              </View>
            </TouchableOpacity>

            {/* ACTIVIDAD RECIENTE */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Actividad Reciente</Text>
                <TouchableOpacity onPress={irAMisPostulaciones}>
                  <Text style={styles.seeAllText}>Ver todas</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.activityList}>
                {recentActivities.map((activity, index) => (
                  <ActivityItem 
                    key={index}
                    company={activity.company}
                    position={activity.position}
                    status={activity.status}
                    date={activity.date}
                    onPress={() => navigation.navigate('MisPostulaciones')}
                  />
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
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
  // Activity
  activityList: {
    marginBottom: 8,
  },
  activityItem: {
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
  activityLeft: {
    flex: 1,
  },
  activityCompany: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  activityPosition: {
    fontSize: 13,
    color: '#94A3B8',
  },
  activityRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  activityDate: {
    fontSize: 12,
    color: '#64748B',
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