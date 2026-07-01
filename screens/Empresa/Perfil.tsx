// screens/Empresa/Perfil.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  TextInput,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function PerfilEmpresa({ navigation }: any) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Datos de la empresa
  const [companyData, setCompanyData] = useState({
    name: 'TechCorp Solutions',
    email: 'contacto@techcorp.com',
    phone: '+52 55 1234 5678',
    website: 'www.techcorp.com',
    industry: 'Tecnología',
    employees: '150',
    location: 'Ciudad de México',
    description: 'Empresa líder en desarrollo de software con más de 10 años en el mercado. Especializados en soluciones empresariales personalizadas.',
    socialMedia: {
      linkedin: 'techcorp',
      twitter: '@techcorp',
    },
  });

  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsEditing(false);
      Alert.alert(
        '✅ Perfil actualizado',
        'La información de la empresa ha sido guardada correctamente.',
        [{ text: 'OK' }]
      );
    }, 1500);
  };

  const handleChange = (field: string, value: string) => {
    setCompanyData(prev => ({ ...prev, [field]: value }));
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
          <Text style={styles.headerTitle}>Perfil de Empresa</Text>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => isEditing ? handleSave() : setIsEditing(true)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.editButtonText}>
                {isEditing ? 'Guardar' : 'Editar'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={['#4F46E5', '#7C3AED']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>TC</Text>
            </LinearGradient>
            {isEditing && (
              <TouchableOpacity style={styles.changePhoto}>
                <Ionicons name="camera-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            <Text style={styles.companyName}>{companyData.name}</Text>
            <Text style={styles.companyIndustry}>{companyData.industry}</Text>
          </View>

          {/* Información de la empresa */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Información General</Text>
            
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Nombre de la empresa</Text>
              {isEditing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={companyData.name}
                  onChangeText={(text) => handleChange('name', text)}
                  placeholderTextColor="#64748B"
                />
              ) : (
                <Text style={styles.fieldValue}>{companyData.name}</Text>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Industria</Text>
              {isEditing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={companyData.industry}
                  onChangeText={(text) => handleChange('industry', text)}
                  placeholderTextColor="#64748B"
                />
              ) : (
                <Text style={styles.fieldValue}>{companyData.industry}</Text>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Número de empleados</Text>
              {isEditing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={companyData.employees}
                  onChangeText={(text) => handleChange('employees', text)}
                  placeholderTextColor="#64748B"
                  keyboardType="number-pad"
                />
              ) : (
                <Text style={styles.fieldValue}>{companyData.employees} empleados</Text>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Ubicación</Text>
              {isEditing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={companyData.location}
                  onChangeText={(text) => handleChange('location', text)}
                  placeholderTextColor="#64748B"
                />
              ) : (
                <Text style={styles.fieldValue}>{companyData.location}</Text>
              )}
            </View>
          </View>

          {/* Información de contacto */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Información de Contacto</Text>
            
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Correo electrónico</Text>
              {isEditing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={companyData.email}
                  onChangeText={(text) => handleChange('email', text)}
                  placeholderTextColor="#64748B"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              ) : (
                <Text style={styles.fieldValue}>{companyData.email}</Text>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Teléfono</Text>
              {isEditing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={companyData.phone}
                  onChangeText={(text) => handleChange('phone', text)}
                  placeholderTextColor="#64748B"
                  keyboardType="phone-pad"
                />
              ) : (
                <Text style={styles.fieldValue}>{companyData.phone}</Text>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Sitio web</Text>
              {isEditing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={companyData.website}
                  onChangeText={(text) => handleChange('website', text)}
                  placeholderTextColor="#64748B"
                  autoCapitalize="none"
                />
              ) : (
                <Text style={styles.fieldValue}>{companyData.website}</Text>
              )}
            </View>
          </View>

          {/* Descripción */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Descripción</Text>
            {isEditing ? (
              <TextInput
                style={styles.textArea}
                value={companyData.description}
                onChangeText={(text) => handleChange('description', text)}
                placeholderTextColor="#64748B"
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
            ) : (
              <Text style={styles.fieldValue}>{companyData.description}</Text>
            )}
          </View>

          {/* Redes Sociales */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Redes Sociales</Text>
            
            <View style={styles.socialItem}>
              <View style={styles.socialIcon}>
                <Ionicons name="logo-linkedin" size={20} color="#0A66C2" />
              </View>
              {isEditing ? (
                <TextInput
                  style={styles.socialInput}
                  value={companyData.socialMedia.linkedin}
                  onChangeText={(text) => setCompanyData(prev => ({
                    ...prev,
                    socialMedia: { ...prev.socialMedia, linkedin: text }
                  }))}
                  placeholderTextColor="#64748B"
                  placeholder="LinkedIn"
                />
              ) : (
                <Text style={styles.socialText}>@{companyData.socialMedia.linkedin}</Text>
              )}
            </View>

            <View style={styles.socialDivider} />

            <View style={styles.socialItem}>
              <View style={styles.socialIcon}>
                <Ionicons name="logo-twitter" size={20} color="#1DA1F2" />
              </View>
              {isEditing ? (
                <TextInput
                  style={styles.socialInput}
                  value={companyData.socialMedia.twitter}
                  onChangeText={(text) => setCompanyData(prev => ({
                    ...prev,
                    socialMedia: { ...prev.socialMedia, twitter: text }
                  }))}
                  placeholderTextColor="#64748B"
                  placeholder="Twitter"
                />
              ) : (
                <Text style={styles.socialText}>{companyData.socialMedia.twitter}</Text>
              )}
            </View>
          </View>

          {/* Preferencias */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Preferencias</Text>
            
            <View style={styles.preferenceItem}>
              <View style={styles.preferenceLeft}>
                <Ionicons name="notifications-outline" size={20} color="#94A3B8" />
                <Text style={styles.preferenceText}>Notificaciones</Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#334155', true: '#4F46E5' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.preferenceDivider} />

            <View style={styles.preferenceItem}>
              <View style={styles.preferenceLeft}>
                <Ionicons name="moon-outline" size={20} color="#94A3B8" />
                <Text style={styles.preferenceText}>Modo Oscuro</Text>
              </View>
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: '#334155', true: '#4F46E5' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Botón de cerrar sesión */}
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={() => {
              Alert.alert(
                'Cerrar Sesión',
                '¿Estás seguro de que quieres salir?',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Salir', onPress: () => navigation.replace('Login'), style: 'destructive' },
                ]
              );
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>

          <View style={{ height: 20 }} />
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
  editButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: '#4F46E5',
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 24,
    position: 'relative',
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
  changePhoto: {
    position: 'absolute',
    bottom: 12,
    right: 120,
    backgroundColor: '#4F46E5',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0F172A',
  },
  companyName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  companyIndustry: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 12,
  },
  field: {
    paddingVertical: 4,
  },
  fieldLabel: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 16,
    color: '#F8FAFC',
  },
  fieldInput: {
    fontSize: 16,
    color: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#4F46E5',
    paddingVertical: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 12,
  },
  textArea: {
    fontSize: 15,
    color: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#4F46E5',
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  socialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  socialIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  socialInput: {
    flex: 1,
    fontSize: 15,
    color: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#4F46E5',
    paddingVertical: 4,
  },
  socialText: {
    fontSize: 15,
    color: '#94A3B8',
  },
  socialDivider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 6,
  },
  preferenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  preferenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  preferenceText: {
    color: '#F8FAFC',
    fontSize: 15,
    marginLeft: 12,
  },
  preferenceDivider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
});