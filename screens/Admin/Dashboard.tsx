// screens/Admin/Dashboard.tsx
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
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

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
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <View style={styles.statFooter}>
      <Text style={styles.statLabel}>{label}</Text>
      {trend && (
        <View style={styles.trendContainer}>
          <Ionicons 
            name={trendUp ? 'arrow-up-outline' : 'arrow-down-outline'} 
            size={14} 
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

interface UserItemProps {
  name: string;
  email: string;
  role: 'Admin' | 'Empresa' | 'Candidato';
  status: 'Activo' | 'Inactivo' | 'Suspendido';
  date: string;
  onPress?: () => void;
}

const UserItem: React.FC<UserItemProps> = ({
  name,
  email,
  role,
  status,
  date,
  onPress,
}) => {
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin':
        return '#8B5CF6';
      case 'Empresa':
        return '#4F46E5';
      case 'Candidato':
        return '#34D399';
      default:
        return '#64748B';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Activo':
        return '#34D399';
      case 'Inactivo':
        return '#F59E0B';
      case 'Suspendido':
        return '#EF4444';
      default:
        return '#64748B';
    }
  };

  return (
    <TouchableOpacity style={styles.userItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.userLeft}>
        <View style={[styles.userAvatar, { backgroundColor: getRoleColor(role) }]}>
          <Text style={styles.userAvatarText}>
            {name.split(' ').map(n => n[0]).join('')}
          </Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{name}</Text>
          <Text style={styles.userEmail}>{email}</Text>
        </View>
      </View>
      <View style={styles.userRight}>
        <View style={[styles.roleBadge, { backgroundColor: getRoleColor(role) + '20' }]}>
          <Text style={[styles.roleText, { color: getRoleColor(role) }]}>{role}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(status) }]}>{status}</Text>
        </View>
        <Text style={styles.userDate}>{date}</Text>
      </View>
    </TouchableOpacity>
  );
};

interface NotificationProps {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}

const NotificationItem: React.FC<{ notification: NotificationProps; onPress?: () => void }> = ({ 
  notification, 
  onPress 
}) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'info':
        return '#818CF8';
      case 'success':
        return '#34D399';
      case 'warning':
        return '#F59E0B';
      case 'error':
        return '#EF4444';
      default:
        return '#64748B';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'info':
        return 'information-circle-outline';
      case 'success':
        return 'checkmark-circle-outline';
      case 'warning':
        return 'warning-outline';
      case 'error':
        return 'alert-circle-outline';
      default:
        return 'ellipse-outline';
    }
  };

  return (
    <TouchableOpacity style={[styles.notificationItem, !notification.read && styles.notificationUnread]} onPress={onPress}>
      <View style={[styles.notificationIcon, { backgroundColor: getTypeColor(notification.type) + '20' }]}>
        <Ionicons name={getTypeIcon(notification.type)} size={20} color={getTypeColor(notification.type)} />
      </View>
      <View style={styles.notificationContent}>
        <Text style={styles.notificationTitle}>{notification.title}</Text>
        <Text style={styles.notificationMessage} numberOfLines={2}>{notification.message}</Text>
        <Text style={styles.notificationTime}>{notification.time}</Text>
      </View>
      {!notification.read && <View style={styles.notificationDot} />}
    </TouchableOpacity>
  );
};

export default function DashboardAdmin({ navigation }: any) {
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  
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
      icon: 'people-outline' as const, 
      label: 'Usuarios Totales', 
      value: '1,284', 
      color: '#4F46E5',
      trend: '+12%',
      trendUp: true,
      onPress: () => navigation.navigate('Candidatos')
    },
    { 
      icon: 'business-outline' as const, 
      label: 'Empresas Registradas', 
      value: 87, 
      color: '#8B5CF6',
      trend: '+5',
      trendUp: true,
      onPress: () => navigation.navigate('Empresas')
    },
    { 
      icon: 'document-text-outline' as const, 
      label: 'Vacantes Activas', 
      value: 234, 
      color: '#EC4899',
      trend: '+18%',
      trendUp: true,
      onPress: () => navigation.navigate('VacantesAdmin')
    },
    { 
      icon: 'people-circle-outline' as const, 
      label: 'Candidatos Activos', 
      value: 963, 
      color: '#34D399',
      trend: '+8%',
      trendUp: true,
      onPress: () => navigation.navigate('Candidatos')  
    },
  ];

  const recentUsers = [
    { name: 'María González', email: 'maria@techcorp.com', role: 'Empresa' as const, status: 'Activo' as const, date: 'Hace 2 horas' },
    { name: 'Juan Pérez', email: 'juan.perez@gmail.com', role: 'Candidato' as const, status: 'Activo' as const, date: 'Hace 4 horas' },
    { name: 'Laura Sánchez', email: 'laura@empresasoft.com', role: 'Empresa' as const, status: 'Inactivo' as const, date: 'Hace 1 día' },
    { name: 'Carlos Ruiz', email: 'carlos.ruiz@gmail.com', role: 'Candidato' as const, status: 'Suspendido' as const, date: 'Hace 2 días' },
    { name: 'Ana Martínez', email: 'ana@admin.com', role: 'Admin' as const, status: 'Activo' as const, date: 'Hace 3 días' },
  ];

  const notifications: NotificationProps[] = [
    { id: '1', title: 'Nuevo usuario registrado', message: 'TechCorp se ha registrado en la plataforma', time: 'Hace 5 min', read: false, type: 'success' },
    { id: '2', title: 'Vacante publicada', message: 'Google publicó una nueva vacante para React Developer', time: 'Hace 30 min', read: false, type: 'info' },
    { id: '3', title: 'Reporte generado', message: 'Reporte mensual de actividad disponible', time: 'Hace 2 horas', read: true, type: 'info' },
    { id: '4', title: 'Usuario suspendido', message: 'Carlos Ruiz ha sido suspendido por actividad sospechosa', time: 'Hace 3 horas', read: true, type: 'warning' },
    { id: '5', title: 'Error en sistema', message: 'Error al procesar pago de EmpresaSoft', time: 'Hace 5 horas', read: true, type: 'error' },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres salir?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Salir',
          onPress: () => {
            navigation.replace('Login');
          },
          style: 'destructive',
        },
      ],
      { cancelable: true }
    );
  };

  // ✅ FUNCIÓN ACTUALIZADA - Navega a DetalleUsuario
  const handleUserPress = (user: any) => {
    setSelectedUser(user);
    Alert.alert(
      'Perfil de Usuario',
      `👤 ${user.name}\n📧 ${user.email}\n🎯 ${user.role}\n📊 ${user.status}`,
      [
        { 
          text: 'Ver perfil completo', 
          onPress: () => navigation.navigate('DetalleUsuario', { user })  // ✅ Navega a DetalleUsuario
        },
        { text: 'Cerrar', style: 'cancel' },
      ]
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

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
                <Text style={styles.greeting}>⚙️ Hola, Admin</Text>
                <Text style={styles.subGreeting}>Panel de control de la plataforma</Text>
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
                
                {/* ✅ PERFIL ADMIN - Navega a PerfilAdmin */}
                <TouchableOpacity 
                  style={styles.profileButton}
                  onPress={() => navigation.navigate('Perfil')}  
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
              {/* Gestionar Usuarios → Candidatos */}
              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={() => navigation.navigate('Candidatos')}  
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#4F46E5', '#7C3AED']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="people-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Gestionar Usuarios</Text>
              </TouchableOpacity>

              {/* Empresas */}
              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={() => navigation.navigate('Empresas')}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#6D28D9']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="business-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Empresas</Text>
              </TouchableOpacity>

              {/* Analizar CV */}
              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={() => navigation.navigate('AnalisisCV')}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#EC4899', '#BE185D']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="document-text-outline" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.quickActionText}>Analizar CV</Text>
              </TouchableOpacity>

              {/* ✅ VACANTES - Navega a VacantesAdmin */}
              <TouchableOpacity 
                style={styles.quickActionButton}
                onPress={() => navigation.navigate('Vacantes')}  
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#34D399', '#059669']}
                  style={styles.quickActionIcon}
                >
                  <Ionicons name="briefcase-outline" size={24} color="#FFFFFF" />  
                </LinearGradient>
                <Text style={styles.quickActionText}>Vacantes</Text> 
              </TouchableOpacity>
            </View>

            {/* USUARIOS RECIENTES */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Usuarios Recientes</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Candidatos')}>  
                  <Text style={styles.seeAllText}>Ver todos</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.userList}>
                {recentUsers.map((user, index) => (
                  <UserItem 
                    key={index} 
                    {...user} 
                    onPress={() => handleUserPress(user)}
                  />
                ))}
              </View>
            </View>

            <View style={{ height: 20 }} />
          </ScrollView>
        </Animated.View>
      </LinearGradient>

      {/* MODAL DE NOTIFICACIONES */}
      <Modal
        visible={notificationsVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setNotificationsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notificaciones</Text>
              <TouchableOpacity 
                onPress={() => setNotificationsVisible(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close-outline" size={24} color="#F8FAFC" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={notifications}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <NotificationItem 
                  notification={item} 
                  onPress={() => {
                    setNotificationsVisible(false);
                  }}
                />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.notificationsList}
              ListEmptyComponent={
                <View style={styles.emptyNotifications}>
                  <Ionicons name="notifications-off-outline" size={48} color="#64748B" />
                  <Text style={styles.emptyNotificationsText}>No hay notificaciones</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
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
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  quickActionButton: {
    alignItems: 'center',
    width: '23%',
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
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
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
    textAlign: 'center',
  },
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
  userList: {
    marginBottom: 8,
  },
  userItem: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  userLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userAvatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: '#94A3B8',
  },
  userRight: {
    alignItems: 'flex-end',
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  userDate: {
    fontSize: 10,
    color: '#64748B',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.8,
    paddingTop: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  modalClose: {
    padding: 4,
  },
  notificationsList: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  notificationUnread: {
    backgroundColor: 'rgba(79, 70, 229, 0.05)',
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  notificationMessage: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 11,
    color: '#64748B',
  },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4F46E5',
    marginLeft: 8,
  },
  emptyNotifications: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyNotificationsText: {
    color: '#64748B',
    fontSize: 16,
    marginTop: 12,
  },
});