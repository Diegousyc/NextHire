// screens/Admin/DetalleUsuario.tsx
import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function DetalleUsuario({ navigation, route }: any) {
  const { user } = route.params || {};

  // Si no hay usuario, mostrar mensaje
  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={{ color: '#F8FAFC' }}>No se encontró el usuario</Text>
        </View>
      </SafeAreaView>
    );
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin': return '#8B5CF6';
      case 'Empresa': return '#4F46E5';
      case 'Candidato': return '#34D399';
      default: return '#64748B';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Activo': return '#34D399';
      case 'Inactivo': return '#F59E0B';
      case 'Suspendido': return '#EF4444';
      default: return '#64748B';
    }
  };

  const handleAction = (action: string) => {
    Alert.alert(
      'Acción',
      `¿Estás seguro de que quieres ${action} a este usuario?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Confirmar', onPress: () => Alert.alert('Éxito', `Usuario ${action} correctamente`) },
      ]
    );
  };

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
          <Text style={styles.headerTitle}>Perfil de Usuario</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* Avatar y nombre */}
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={[getRoleColor(user.role), getRoleColor(user.role) + 'CC']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>
                {user.name.split(' ').map((n: string) => n[0]).join('')}
              </Text>
            </LinearGradient>
            <Text style={styles.userName}>{user.name}</Text>
            <View style={[styles.roleBadge, { backgroundColor: getRoleColor(user.role) + '20' }]}>
              <Text style={[styles.roleText, { color: getRoleColor(user.role) }]}>
                {user.role}
              </Text>
            </View>
          </View>

          {/* Información del usuario */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Información de Contacto</Text>
            
            <View style={styles.infoItem}>
              <Ionicons name="mail-outline" size={20} color="#64748B" />
              <View>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{user.email}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={20} color="#64748B" />
              <View>
                <Text style={styles.infoLabel}>Fecha de registro</Text>
                <Text style={styles.infoValue}>{user.date || 'No disponible'}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <Ionicons name="checkmark-circle-outline" size={20} color="#64748B" />
              <View>
                <Text style={styles.infoLabel}>Estado</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(user.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(user.status) }]}>
                    {user.status}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Acciones */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Acciones</Text>
            
            {user.role === 'Candidato' && (
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => handleAction('ver CV')}
              >
                <Ionicons name="document-text-outline" size={20} color="#818CF8" />
                <Text style={styles.actionText}>Ver CV</Text>
                <Ionicons name="chevron-forward-outline" size={20} color="#64748B" style={styles.actionArrow} />
              </TouchableOpacity>
            )}

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleAction('editar')}
            >
              <Ionicons name="create-outline" size={20} color="#818CF8" />
              <Text style={styles.actionText}>Editar perfil</Text>
              <Ionicons name="chevron-forward-outline" size={20} color="#64748B" style={styles.actionArrow} />
            </TouchableOpacity>

            {user.status !== 'Suspendido' ? (
              <TouchableOpacity 
                style={[styles.actionButton, styles.actionDanger]}
                onPress={() => handleAction('suspender')}
              >
                <Ionicons name="ban-outline" size={20} color="#EF4444" />
                <Text style={[styles.actionText, styles.actionDangerText]}>Suspender usuario</Text>
                <Ionicons name="chevron-forward-outline" size={20} color="#EF4444" style={styles.actionArrow} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={[styles.actionButton, styles.actionSuccess]}
                onPress={() => handleAction('activar')}
              >
                <Ionicons name="checkmark-circle-outline" size={20} color="#34D399" />
                <Text style={[styles.actionText, styles.actionSuccessText]}>Activar usuario</Text>
                <Ionicons name="chevron-forward-outline" size={20} color="#34D399" style={styles.actionArrow} />
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </View>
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '700',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  roleBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 6,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 12,
  },
  infoValue: {
    fontSize: 15,
    color: '#F8FAFC',
    marginLeft: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginLeft: 12,
    marginTop: 2,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  actionText: {
    color: '#F8FAFC',
    fontSize: 15,
    marginLeft: 12,
    flex: 1,
  },
  actionArrow: {
    marginLeft: 'auto',
  },
  actionDanger: {
    borderBottomWidth: 0,
  },
  actionDangerText: {
    color: '#EF4444',
  },
  actionSuccess: {
    borderBottomWidth: 0,
  },
  actionSuccessText: {
    color: '#34D399',
  },
});