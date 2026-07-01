// screens/Admin/CrearVacante.tsx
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
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { addVacante } from '../../services/VacanteStorage';

export default function CrearVacante({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    applicants: '',
    status: 'Activa' as 'Activa' | 'Pausada' | 'Cerrada',
    description: '',
    requirements: '',
    salary: '',
    employmentType: '',
    modality: '',
  });

  // Opciones predefinidas
  const employmentTypes = [
    { label: 'Tiempo completo', value: 'Tiempo completo' },
    { label: 'Medio tiempo', value: 'Medio tiempo' },
    { label: 'Freelance', value: 'Freelance' },
    { label: 'Prácticas', value: 'Prácticas' },
  ];

  const modalities = [
    { label: 'Remoto', value: 'Remoto' },
    { label: 'Presencial', value: 'Presencial' },
    { label: 'Híbrido', value: 'Híbrido' },
  ];

  const salaryRanges = [
    { label: '$30,000 - $45,000 USD', value: '$30,000 - $45,000 USD' },
    { label: '$45,000 - $60,000 USD', value: '$45,000 - $60,000 USD' },
    { label: '$60,000 - $80,000 USD', value: '$60,000 - $80,000 USD' },
    { label: '$80,000 - $100,000 USD', value: '$80,000 - $100,000 USD' },
    { label: '$100,000+ USD', value: '$100,000+ USD' },
    { label: 'No especificado', value: 'No especificado' },
  ];

  const statusOptions = [
    { label: 'Activa', value: 'Activa', color: '#34D399' },
    { label: 'Pausada', value: 'Pausada', color: '#F59E0B' },
    { label: 'Cerrada', value: 'Cerrada', color: '#EF4444' },
  ];

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'El título de la vacante es obligatorio');
      return false;
    }
    if (!formData.company.trim()) {
      Alert.alert('Error', 'El nombre de la empresa es obligatorio');
      return false;
    }
    if (!formData.location.trim()) {
      Alert.alert('Error', 'La ubicación es obligatoria');
      return false;
    }
    if (!formData.applicants.trim() || isNaN(Number(formData.applicants))) {
      Alert.alert('Error', 'Ingresa un número válido de candidatos');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const avatar = formData.company.trim().split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
      const now = new Date();
      const date = 'Hoy';

      const newVacante = {
        title: formData.title.trim(),
        company: formData.company.trim(),
        companyAvatar: avatar,
        location: formData.location.trim(),
        applicants: parseInt(formData.applicants),
        status: formData.status,
        date: date,
        description: formData.description.trim(),
        requirements: formData.requirements.split(',').map(r => r.trim()).filter(r => r),
        salary: formData.salary || 'No especificado',
        employmentType: formData.employmentType || 'No especificado',
        modality: formData.modality || 'No especificado',
        postedBy: 'Administrador',
      };

      await addVacante(newVacante);
      
      Alert.alert(
        '✅ Vacante creada',
        `"${formData.title}" ha sido publicada correctamente`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error creando vacante:', error);
      Alert.alert('Error', 'No se pudo crear la vacante. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const renderOptionButtons = (
    options: { label: string; value: string; color?: string }[],
    selectedValue: string,
    fieldName: string
  ) => {
    return (
      <View style={styles.optionsContainer}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.optionButton,
              selectedValue === option.value && styles.optionButtonActive,
              option.color && selectedValue === option.value && { borderColor: option.color },
            ]}
            onPress={() => handleChange(fieldName, option.value)}
          >
            <Text
              style={[
                styles.optionButtonText,
                selectedValue === option.value && styles.optionButtonTextActive,
                option.color && selectedValue === option.value && { color: option.color },
              ]}
            >
              {option.label}
            </Text>
            {selectedValue === option.value && (
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={option.color || '#818CF8'}
                style={styles.optionCheck}
              />
            )}
          </TouchableOpacity>
        ))}
      </View>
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
          <Text style={styles.headerTitle}>Nueva Vacante</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* Icono */}
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#4F46E5', '#7C3AED']}
              style={styles.iconGradient}
            >
              <Ionicons name="briefcase-outline" size={40} color="#FFFFFF" />
            </LinearGradient>
          </View>

          <Text style={styles.subtitle}>Completa los datos de la nueva vacante</Text>

          {/* Formulario */}
          <View style={styles.form}>
            {/* Título */}
            <View style={styles.inputContainer}>
              <Ionicons name="document-text-outline" size={20} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Título de la vacante *"
                placeholderTextColor="#64748B"
                value={formData.title}
                onChangeText={(text) => handleChange('title', text)}
              />
            </View>

            {/* Empresa */}
            <View style={styles.inputContainer}>
              <Ionicons name="business-outline" size={20} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Nombre de la empresa *"
                placeholderTextColor="#64748B"
                value={formData.company}
                onChangeText={(text) => handleChange('company', text)}
              />
            </View>

            {/* Ubicación */}
            <View style={styles.inputContainer}>
              <Ionicons name="location-outline" size={20} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Ubicación *"
                placeholderTextColor="#64748B"
                value={formData.location}
                onChangeText={(text) => handleChange('location', text)}
              />
            </View>

            {/* Candidatos */}
            <View style={styles.inputContainer}>
              <Ionicons name="people-outline" size={20} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Número de candidatos *"
                placeholderTextColor="#64748B"
                value={formData.applicants}
                onChangeText={(text) => handleChange('applicants', text)}
                keyboardType="number-pad"
              />
            </View>

            {/* Tipo de empleo - Opciones múltiples */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Tipo de empleo</Text>
              {renderOptionButtons(employmentTypes, formData.employmentType, 'employmentType')}
            </View>

            {/* Modalidad - Opciones múltiples */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Modalidad de trabajo</Text>
              {renderOptionButtons(modalities, formData.modality, 'modality')}
            </View>

            {/* Salario - Opciones múltiples */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Rango salarial</Text>
              {renderOptionButtons(salaryRanges, formData.salary, 'salary')}
            </View>

            {/* Estado - Opciones múltiples */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Estado de la vacante</Text>
              {renderOptionButtons(statusOptions, formData.status, 'status')}
            </View>

            {/* Descripción */}
            <View style={styles.inputContainer}>
              <Ionicons name="document-text-outline" size={20} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Descripción de la vacante"
                placeholderTextColor="#64748B"
                value={formData.description}
                onChangeText={(text) => handleChange('description', text)}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* Requisitos */}
            <View style={styles.inputContainer}>
              <Ionicons name="construct-outline" size={20} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Requisitos (separados por comas, ej: React, TypeScript, Redux)"
                placeholderTextColor="#64748B"
                value={formData.requirements}
                onChangeText={(text) => handleChange('requirements', text)}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Botón de crear */}
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={loading ? ['#334155', '#1E293B'] : ['#4F46E5', '#7C3AED']}
                style={styles.createGradient}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <View style={styles.createContent}>
                    <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.createText}>Publicar Vacante</Text>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>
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
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  iconGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 20,
  },
  form: {
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 48,
    color: '#F8FAFC',
    fontSize: 15,
  },
  textArea: {
    height: 80,
    paddingTop: 12,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    color: '#94A3B8',
    fontSize: 14,
    marginBottom: 8,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    marginRight: 8,
    marginBottom: 8,
  },
  optionButtonActive: {
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    borderColor: '#818CF8',
  },
  optionButtonText: {
    color: '#94A3B8',
    fontSize: 13,
  },
  optionButtonTextActive: {
    color: '#818CF8',
  },
  optionCheck: {
    marginLeft: 6,
  },
  createButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    marginTop: 8,
  },
  createGradient: {
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  createText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
    marginLeft: 8,
  },
});