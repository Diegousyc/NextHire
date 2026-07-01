// screens/Candidato/Perfil.tsx
import React, { useState } from 'react';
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
  Switch,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface Skill {
  id: string;
  name: string;
  level: 'Básico' | 'Intermedio' | 'Avanzado' | 'Experto';
}

interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
}

export default function Perfil({ navigation }: any) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Datos personales
  const [name, setName] = useState('Diego Contreras');
  const [title, setTitle] = useState('Senior React Native Developer');
  const [email, setEmail] = useState('diego.contreras@email.com');
  const [phone, setPhone] = useState('+52 55 1234 5678');
  const [location, setLocation] = useState('Ciudad de México');
  const [bio, setBio] = useState(
    'Desarrollador mobile con más de 5 años de experiencia en React Native. Apasionado por crear aplicaciones escalables y de alta calidad. Me encanta el trabajo en equipo y aprender nuevas tecnologías.'
  );
  
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const skills: Skill[] = [
    { id: '1', name: 'React Native', level: 'Experto' },
    { id: '2', name: 'TypeScript', level: 'Avanzado' },
    { id: '3', name: 'JavaScript', level: 'Experto' },
    { id: '4', name: 'Redux', level: 'Avanzado' },
    { id: '5', name: 'Firebase', level: 'Intermedio' },
    { id: '6', name: 'Node.js', level: 'Intermedio' },
  ];

  const experiences: Experience[] = [
    {
      id: '1',
      company: 'Google',
      position: 'Senior React Native Developer',
      startDate: 'Ene 2023',
      endDate: 'Presente',
      current: true,
      description: 'Desarrollo de aplicaciones móviles para productos de Google.',
    },
    {
      id: '2',
      company: 'Meta',
      position: 'React Native Developer',
      startDate: 'Jun 2020',
      endDate: 'Dic 2022',
      current: false,
      description: 'Desarrollo de features para la aplicación de Facebook.',
    },
    {
      id: '3',
      company: 'Amazon',
      position: 'Junior Developer',
      startDate: 'Ene 2019',
      endDate: 'May 2020',
      current: false,
      description: 'Mantenimiento y desarrollo de aplicaciones internas.',
    },
  ];

  const education: Education[] = [
    {
      id: '1',
      institution: 'Tecnológico de Monterrey',
      degree: 'Licenciatura',
      field: 'Ingeniería en Tecnologías Computacionales',
      startDate: '2015',
      endDate: '2019',
    },
    {
      id: '2',
      institution: 'Google',
      degree: 'Certificación',
      field: 'Desarrollo Mobile Avanzado',
      startDate: '2021',
      endDate: '2021',
    },
  ];

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Básico': return '#F59E0B';
      case 'Intermedio': return '#8B5CF6';
      case 'Avanzado': return '#4F46E5';
      case 'Experto': return '#34D399';
      default: return '#64748B';
    }
  };

  const getLevelWidth = (level: string) => {
    switch (level) {
      case 'Básico': return '25%';
      case 'Intermedio': return '50%';
      case 'Avanzado': return '75%';
      case 'Experto': return '100%';
      default: return '0%';
    }
  };

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsEditing(false);
      Alert.alert(
        '✅ Perfil actualizado',
        'Tu información ha sido guardada correctamente.',
        [{ text: 'OK' }]
      );
    }, 1500);
  };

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

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      
      <LinearGradient
        colors={['#0F172A', '#1E293B']}
        style={styles.gradientBackground}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back-outline" size={24} color="#F8FAFC" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mi Perfil</Text>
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

        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          {/* Avatar y nombre */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={['#4F46E5', '#7C3AED']}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>DC</Text>
              </LinearGradient>
              {isEditing && (
                <TouchableOpacity style={styles.changePhotoButton}>
                  <Ionicons name="camera-outline" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
            {isEditing ? (
              <View style={styles.editFields}>
                <TextInput
                  style={styles.inputName}
                  value={name}
                  onChangeText={setName}
                  placeholder="Nombre completo"
                  placeholderTextColor="#64748B"
                />
                <TextInput
                  style={styles.inputTitle}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Título profesional"
                  placeholderTextColor="#64748B"
                />
              </View>
            ) : (
              <>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.title}>{title}</Text>
              </>
            )}
          </View>

          {/* Información de contacto */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Información de Contacto</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoItem}>
                <Ionicons name="mail-outline" size={20} color="#64748B" />
                {isEditing ? (
                  <TextInput
                    style={styles.inputInfo}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Email"
                    placeholderTextColor="#64748B"
                    keyboardType="email-address"
                  />
                ) : (
                  <Text style={styles.infoText}>{email}</Text>
                )}
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoItem}>
                <Ionicons name="call-outline" size={20} color="#64748B" />
                {isEditing ? (
                  <TextInput
                    style={styles.inputInfo}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="Teléfono"
                    placeholderTextColor="#64748B"
                    keyboardType="phone-pad"
                  />
                ) : (
                  <Text style={styles.infoText}>{phone}</Text>
                )}
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoItem}>
                <Ionicons name="location-outline" size={20} color="#64748B" />
                {isEditing ? (
                  <TextInput
                    style={styles.inputInfo}
                    value={location}
                    onChangeText={setLocation}
                    placeholder="Ubicación"
                    placeholderTextColor="#64748B"
                  />
                ) : (
                  <Text style={styles.infoText}>{location}</Text>
                )}
              </View>
            </View>
          </View>

          {/* Biografía */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Biografía</Text>
            <View style={styles.bioCard}>
              {isEditing ? (
                <TextInput
                  style={styles.inputBio}
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Cuéntanos sobre ti..."
                  placeholderTextColor="#64748B"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              ) : (
                <Text style={styles.bioText}>{bio}</Text>
              )}
            </View>
          </View>

          {/* Habilidades */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Habilidades</Text>
              {isEditing && (
                <TouchableOpacity style={styles.addButton}>
                  <Ionicons name="add-circle-outline" size={24} color="#818CF8" />
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.skillsGrid}>
              {skills.map((skill) => (
                <View key={skill.id} style={styles.skillCard}>
                  <View style={styles.skillHeader}>
                    <Text style={styles.skillName}>{skill.name}</Text>
                    <Text style={[styles.skillLevel, { color: getLevelColor(skill.level) }]}>
                      {skill.level}
                    </Text>
                  </View>
                  <View style={styles.skillBar}>
                    <View 
                      style={[
                        styles.skillBarFill, 
                        { 
                          width: getLevelWidth(skill.level),
                          backgroundColor: getLevelColor(skill.level),
                        }
                      ]} 
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Experiencia Laboral */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Experiencia Laboral</Text>
              {isEditing && (
                <TouchableOpacity style={styles.addButton}>
                  <Ionicons name="add-circle-outline" size={24} color="#818CF8" />
                </TouchableOpacity>
              )}
            </View>
            {experiences.map((exp) => (
              <View key={exp.id} style={styles.experienceCard}>
                <View style={styles.experienceHeader}>
                  <View>
                    <Text style={styles.experienceCompany}>{exp.company}</Text>
                    <Text style={styles.experiencePosition}>{exp.position}</Text>
                  </View>
                  {exp.current && (
                    <View style={styles.currentBadge}>
                      <Text style={styles.currentBadgeText}>Actual</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.experienceDate}>
                  {exp.startDate} - {exp.endDate}
                </Text>
                <Text style={styles.experienceDescription}>{exp.description}</Text>
              </View>
            ))}
          </View>

          {/* Educación */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Educación</Text>
              {isEditing && (
                <TouchableOpacity style={styles.addButton}>
                  <Ionicons name="add-circle-outline" size={24} color="#818CF8" />
                </TouchableOpacity>
              )}
            </View>
            {education.map((edu) => (
              <View key={edu.id} style={styles.educationCard}>
                <Text style={styles.educationInstitution}>{edu.institution}</Text>
                <Text style={styles.educationDegree}>
                  {edu.degree} en {edu.field}
                </Text>
                <Text style={styles.educationDate}>
                  {edu.startDate} - {edu.endDate}
                </Text>
              </View>
            ))}
          </View>

          {/* Preferencias */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferencias</Text>
            <View style={styles.preferencesCard}>
              <View style={styles.preferenceItem}>
                <View style={styles.preferenceLeft}>
                  <Ionicons name="notifications-outline" size={20} color="#64748B" />
                  <Text style={styles.preferenceText}>Notificaciones</Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: '#334155', true: '#4F46E5' }}
                  thumbColor="#FFFFFF"
                />
              </View>
              <View style={styles.preferenceDivider} />
              <View style={styles.preferenceItem}>
                <View style={styles.preferenceLeft}>
                  <Ionicons name="moon-outline" size={20} color="#64748B" />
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
          </View>

          {/* Botón de cerrar sesión */}
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
          </TouchableOpacity>

          <View style={{ height: 20 }} />
        </ScrollView>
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
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  // Avatar Section
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '700',
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4F46E5',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0F172A',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  title: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 2,
  },
  editFields: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 20,
  },
  inputName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#4F46E5',
    paddingVertical: 4,
  },
  inputTitle: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#4F46E5',
    paddingVertical: 4,
    marginTop: 4,
  },
  // Sections
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  addButton: {
    padding: 4,
  },
  // Info Card
  infoCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoText: {
    fontSize: 15,
    color: '#F8FAFC',
    marginLeft: 12,
  },
  inputInfo: {
    flex: 1,
    fontSize: 15,
    color: '#F8FAFC',
    marginLeft: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#4F46E5',
    paddingVertical: 2,
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#334155',
  },
  // Bio Card
  bioCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  bioText: {
    fontSize: 15,
    color: '#94A3B8',
    lineHeight: 22,
  },
  inputBio: {
    fontSize: 15,
    color: '#F8FAFC',
    minHeight: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#4F46E5',
    borderRadius: 8,
    padding: 12,
  },
  // Skills
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  skillCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    width: '48%',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  skillName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#F8FAFC',
  },
  skillLevel: {
    fontSize: 12,
    fontWeight: '600',
  },
  skillBar: {
    height: 4,
    backgroundColor: '#334155',
    borderRadius: 2,
    overflow: 'hidden',
  },
  skillBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  // Experience
  experienceCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  experienceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  experienceCompany: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  experiencePosition: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 2,
  },
  currentBadge: {
    backgroundColor: '#34D399',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  currentBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  experienceDate: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  experienceDescription: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 6,
    lineHeight: 20,
  },
  // Education
  educationCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  educationInstitution: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  educationDegree: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 2,
  },
  educationDate: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  // Preferences
  preferencesCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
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
    fontSize: 15,
    color: '#F8FAFC',
    marginLeft: 12,
  },
  preferenceDivider: {
    height: 1,
    backgroundColor: '#334155',
  },
  // Logout
  logoutButton: {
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