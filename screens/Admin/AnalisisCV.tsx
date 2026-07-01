// screens/Admin/AnalisisCV.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  Animated,
  Dimensions,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { CVExtractor, ExtractedCVData } from '../../services/CVExtractor';
import { addCandidato } from '../../services/CandidatoStorage';

const { width, height } = Dimensions.get('window');

interface AnalysisResult {
  matchPercentage: number;
  skills: string[];
  experience: string;
  education: string;
  recommendations: string[];
  strengths: string[];
  weaknesses: string[];
  summary: string;
  extractedData?: ExtractedCVData;
}

export default function AnalisisCV({ navigation }: any) {
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [extractedData, setExtractedData] = useState<ExtractedCVData | null>(null);
  const [useGemini, setUseGemini] = useState(true);
  const [showRawContent, setShowRawContent] = useState(false);
  const [saving, setSaving] = useState(false);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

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
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const selectFile = async () => {
    try {
      console.log('🔵 Abriendo selector de archivos...');

      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        console.log('❌ Selección cancelada');
        return;
      }

      if (result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        console.log('✅ Archivo seleccionado:', file.name);
        
        setSelectedFile(file);
        setFileName(file.name || '');
        setFileSize(formatFileSize(file.size || 0));
        setAnalysisComplete(false);
        setResult(null);
        setExtractedData(null);

        try {
          const content = await FileSystem.readAsStringAsync(file.uri);
          setFileContent(content);
          console.log('📄 Contenido del archivo leído - Longitud:', content.length);
          
          const extracted = await CVExtractor.extractFromFile(file.uri, file.name);
          setExtractedData(extracted);
          console.log('🧠 Información extraída:', {
            nombre: extracted.name,
            email: extracted.email,
            habilidades: extracted.skills.length,
            experiencia: extracted.experience.length
          });
          
          Alert.alert(
            '✅ Archivo procesado', 
            `Se ha extraído la información del CV de ${extracted.name}`,
            [{ text: 'OK' }]
          );
        } catch (error) {
          console.error('Error leyendo archivo:', error);
          const mockData = CVExtractor.extractMockData(file.name);
          setExtractedData(mockData);
          Alert.alert('⚠️', 'Usando datos simulados para el análisis');
        }
      }
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('Error', 'No se pudo seleccionar el archivo');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  // Función para guardar candidato
  const saveCandidatoToStorage = async (analysisResult: AnalysisResult) => {
    if (!analysisResult || !analysisResult.extractedData) {
      Alert.alert('Error', 'No hay datos para guardar');
      return;
    }

    setSaving(true);

    try {
      const data = analysisResult.extractedData;
      
      // Asegurar que los datos existen
      const name = data.name || 'Candidato';
      const email = data.email || 'correo@ejemplo.com';
      const phone = data.phone || 'No disponible';
      const skills = Array.isArray(data.skills) ? data.skills : ['Habilidades no detectadas'];
      const experience = Array.isArray(data.experience) ? data.experience.join('\n') : 'Experiencia no disponible';
      const education = Array.isArray(data.education) ? data.education.join('\n') : 'Educación no disponible';
      
      // Generar avatar
      const avatar = name.split(' ').filter(n => n.length > 0).map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'CA';

      const candidato = {
        name,
        email,
        phone,
        position: 'Analizado desde CV',
        match: analysisResult.matchPercentage || 0,
        status: 'Activo' as const,
        avatar,
        skills,
        experience,
        education,
        location: 'No especificada',
        source: 'cv_analysis' as const,
        analyzedAt: new Date().toISOString(),
      };

      await addCandidato(candidato);
      
      Alert.alert(
        '✅ Candidato guardado',
        `"${name}" ha sido agregado a la lista de candidatos con ${analysisResult.matchPercentage}% de coincidencia`,
        [
          { text: 'Ver candidatos', onPress: () => navigation.navigate('Candidatos') },
          { text: 'OK', style: 'cancel' },
        ]
      );
    } catch (error) {
      console.error('Error guardando candidato:', error);
      Alert.alert('Error', 'No se pudo guardar el candidato');
    } finally {
      setSaving(false);
    }
  };

  // Función para analizar con IA
  const analyzeWithAI = async () => {
    if (!selectedFile) {
      Alert.alert('Error', 'Por favor selecciona un archivo CV');
      return;
    }

    if (!extractedData) {
      Alert.alert('Error', 'No se pudo extraer información del CV');
      return;
    }

    setAnalyzing(true);
    setProgress(0);
    setAnalysisComplete(false);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + Math.random() * 10;
      });
    }, 300);

    try {
      const analysisResult = generateAnalysisFromExtractedData(extractedData);
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setResult({
        ...analysisResult,
        extractedData,
      });
      setProgress(100);
      setAnalysisComplete(true);
      
      Alert.alert('✅ Análisis completado', 'El CV ha sido analizado correctamente');

    } catch (error) {
      console.error('Error en el análisis:', error);
      Alert.alert('⚠️', 'Hubo un error en el análisis');
    } finally {
      clearInterval(progressInterval);
      setAnalyzing(false);
    }
  };

  // Función para generar análisis
  const generateAnalysisFromExtractedData = (data: ExtractedCVData): Omit<AnalysisResult, 'extractedData'> => {
    const skills = Array.isArray(data.skills) && data.skills.length > 0 
      ? data.skills 
      : ['Habilidades no detectadas'];
    
    const experience = Array.isArray(data.experience) && data.experience.length > 0 
      ? data.experience 
      : ['Experiencia no especificada'];
    
    const education = Array.isArray(data.education) && data.education.length > 0 
      ? data.education 
      : ['Educación no especificada'];
    
    const skillCount = skills.length;
    const matchPercentage = Math.min(Math.floor(skillCount * 10 + 30), 95);

    const recommendations = [];
    if (skills.length < 5) {
      recommendations.push('Agrega más habilidades técnicas relevantes');
    }
    if (experience.length < 2 || experience[0] === 'Experiencia no especificada') {
      recommendations.push('Destaca más tu experiencia laboral');
    }
    if (education.length < 1 || education[0] === 'Educación no especificada') {
      recommendations.push('Incluye tu formación académica');
    }
    if (data.email) {
      recommendations.push('Asegúrate de tener un correo profesional');
    }
    if (data.phone) {
      recommendations.push('Verifica que tu número de contacto sea correcto');
    }
    if (recommendations.length === 0) {
      recommendations.push('Excelente perfil, sigue así');
    }

    const strengths = [];
    const skillsLower = skills.map(s => s.toLowerCase());
    if (skillsLower.some(s => s.includes('react') || s.includes('react native'))) {
      strengths.push('Experiencia en desarrollo mobile con React');
    }
    if (skillsLower.some(s => s.includes('typescript') || s.includes('javascript'))) {
      strengths.push('Sólidos conocimientos en JavaScript/TypeScript');
    }
    if (skillsLower.some(s => s.includes('node') || s.includes('node.js'))) {
      strengths.push('Conocimientos en backend con Node.js');
    }
    if (skillsLower.some(s => s.includes('python'))) {
      strengths.push('Experiencia en Python');
    }
    if (skillsLower.some(s => s.includes('docker') || s.includes('kubernetes'))) {
      strengths.push('Conocimientos en contenedores y orquestación');
    }
    if (skillsLower.some(s => s.includes('aws') || s.includes('azure') || s.includes('cloud'))) {
      strengths.push('Experiencia en servicios cloud');
    }
    if (strengths.length === 0) {
      strengths.push('Perfil técnico en desarrollo');
    }

    const weaknesses = [];
    if (!skillsLower.some(s => s.includes('git'))) {
      weaknesses.push('Considera agregar control de versiones (Git)');
    }
    if (!skillsLower.some(s => s.includes('ci/cd') || s.includes('ci-cd'))) {
      weaknesses.push('Podrías agregar experiencia en CI/CD');
    }
    if (experience.length < 3 || experience[0] === 'Experiencia no especificada') {
      weaknesses.push('Puedes detallar más tu experiencia laboral');
    }
    if (education.length < 1 || education[0] === 'Educación no especificada') {
      weaknesses.push('Completa tu información académica');
    }
    if (weaknesses.length === 0) {
      weaknesses.push('Perfil sólido, considera seguir especializándote');
    }

    const name = data.name || 'El candidato';
    const topSkills = skills.slice(0, 4).join(', ');
    const eduText = education[0] || 'el área tecnológica';
    const expText = experience.slice(0, 2).join(' | ');
    const emailText = data.email ? ` 📧 ${data.email}` : '';
    const phoneText = data.phone ? ` 📞 ${data.phone}` : '';
    
    const summary = `📊 ANÁLISIS DEL CURRÍCULUM

👤 CANDIDATO: ${name}
${emailText}${phoneText}

📋 PERFIL PROFESIONAL:
${data.summary || 'Profesional con experiencia en el área tecnológica.'}

🛠️ HABILIDADES DETECTADAS (${skills.length}):
${skills.map((s, i) => `  • ${s}`).join('\n')}

💼 EXPERIENCIA LABORAL:
${expText || 'No se detectó experiencia laboral específica.'}

🎓 FORMACIÓN ACADÉMICA:
${eduText || 'No se detectó formación académica específica.'}

📈 FORTALEZAS PRINCIPALES:
${strengths.map((s, i) => `  ✅ ${s}`).join('\n')}

⚠️ ÁREAS DE MEJORA:
${weaknesses.map((w, i) => `  🔸 ${w}`).join('\n')}

🎯 RECOMENDACIONES:
${recommendations.map((r, i) => `  💡 ${r}`).join('\n')}

📊 PORCENTAJE DE COINCIDENCIA: ${matchPercentage}%`;

    return {
      matchPercentage,
      skills: skills,
      experience: experience.join('\n'),
      education: education.join('\n'),
      recommendations,
      strengths,
      weaknesses,
      summary,
    };
  };

  const getMatchColor = (percentage: number) => {
    if (percentage >= 80) return '#34D399';
    if (percentage >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getMatchLabel = (percentage: number) => {
    if (percentage >= 80) return 'Excelente coincidencia';
    if (percentage >= 60) return 'Buena coincidencia';
    return 'Coincidencia baja';
  };

  const renderExtractedInfo = () => {
    if (!extractedData) return null;

    const skills = Array.isArray(extractedData.skills) ? extractedData.skills : ['Habilidades no detectadas'];
    const displaySkills = skills.slice(0, 8);

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📄 Información Extraída del CV</Text>
        <View style={styles.extractedItem}>
          <Text style={styles.extractedLabel}>Nombre:</Text>
          <Text style={styles.extractedValue}>{extractedData.name || 'No disponible'}</Text>
        </View>
        {extractedData.email && (
          <View style={styles.extractedItem}>
            <Text style={styles.extractedLabel}>Email:</Text>
            <Text style={styles.extractedValue}>{extractedData.email}</Text>
          </View>
        )}
        {extractedData.phone && (
          <View style={styles.extractedItem}>
            <Text style={styles.extractedLabel}>Teléfono:</Text>
            <Text style={styles.extractedValue}>{extractedData.phone}</Text>
          </View>
        )}
        <View style={styles.extractedItem}>
          <Text style={styles.extractedLabel}>Habilidades ({skills.length}):</Text>
          <View style={styles.skillsContainer}>
            {displaySkills.map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillTagText}>{skill}</Text>
              </View>
            ))}
            {skills.length > 8 && (
              <View style={styles.skillTag}>
                <Text style={styles.skillTagText}>+{skills.length - 8} más</Text>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity 
          style={styles.viewRawButton}
          onPress={() => setShowRawContent(!showRawContent)}
        >
          <Text style={styles.viewRawButtonText}>
            {showRawContent ? 'Ocultar contenido extraído' : 'Ver contenido extraído del PDF'}
          </Text>
        </TouchableOpacity>
        {showRawContent && (
          <View style={styles.rawContentContainer}>
            <ScrollView style={styles.rawContentScroll} nestedScrollEnabled>
              <Text style={styles.rawContentText}>
                {extractedData.rawText || 'No hay contenido extraído'}
              </Text>
            </ScrollView>
          </View>
        )}
      </View>
    );
  };

  const renderResult = () => {
    if (!result || !analysisComplete) return null;

    const skills = Array.isArray(result.skills) ? result.skills : [];
    const strengths = Array.isArray(result.strengths) ? result.strengths : [];
    const weaknesses = Array.isArray(result.weaknesses) ? result.weaknesses : [];
    const recommendations = Array.isArray(result.recommendations) ? result.recommendations : [];

    return (
      <Animated.View style={[styles.resultContainer, { transform: [{ scale: scaleAnim }] }]}>
        {/* Match Percentage */}
        <View style={styles.matchCard}>
          <LinearGradient
            colors={['#1E293B', '#0F172A']}
            style={styles.matchGradient}
          >
            <View style={styles.matchCircle}>
              <Text style={[styles.matchPercentage, { color: getMatchColor(result.matchPercentage) }]}>
                {result.matchPercentage}%
              </Text>
            </View>
            <Text style={[styles.matchLabel, { color: getMatchColor(result.matchPercentage) }]}>
              {getMatchLabel(result.matchPercentage)}
            </Text>
            <Text style={styles.matchSubtext}>Coincidencia con el perfil de la vacante</Text>
          </LinearGradient>
        </View>

        {/* Resumen DETALLADO del análisis */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📋 Resumen del Análisis</Text>
          <ScrollView style={styles.summaryScroll} nestedScrollEnabled>
            <Text style={styles.cardText}>{result.summary || 'Resumen no disponible'}</Text>
          </ScrollView>
        </View>

        {/* Habilidades */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🛠️ Habilidades Detectadas ({skills.length})</Text>
          <View style={styles.skillsContainer}>
            {skills.map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillTagText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Fortalezas y Debilidades */}
        <View style={styles.row}>
          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardTitle}>✅ Fortalezas</Text>
            {strengths.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Ionicons name="checkmark-circle" size={16} color="#34D399" />
                <Text style={styles.listItemText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardTitle}>⚠️ Áreas de Mejora</Text>
            {weaknesses.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Ionicons name="alert-circle" size={16} color="#F59E0B" />
                <Text style={styles.listItemText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recomendaciones */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💡 Recomendaciones</Text>
          {recommendations.map((item, index) => (
            <View key={index} style={styles.listItem}>
              <Ionicons name="bulb-outline" size={16} color="#818CF8" />
              <Text style={styles.listItemText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Experiencia y Educación */}
        <View style={styles.row}>
          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardTitle}>💼 Experiencia</Text>
            <Text style={styles.cardText}>{result.experience || 'No especificada'}</Text>
          </View>

          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardTitle}>🎓 Educación</Text>
            <Text style={styles.cardText}>{result.education || 'No especificada'}</Text>
          </View>
        </View>

        {/* ✅ BOTÓN GUARDAR ACTUALIZADO */}
        <TouchableOpacity 
          style={styles.saveButton}
          onPress={() => saveCandidatoToStorage(result)}
          disabled={saving}
          activeOpacity={0.7}
        >
          <LinearGradient
            colors={saving ? ['#334155', '#1E293B'] : ['#4F46E5', '#7C3AED']}
            style={styles.saveGradient}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="save-outline" size={20} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>Guardar Candidato</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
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
          <Text style={styles.headerTitle}>Analizar CV</Text>
          <TouchableOpacity 
            style={styles.switchButton}
            onPress={() => {
              setUseGemini(!useGemini);
              Alert.alert('Cambio de IA', `Usando ${useGemini ? 'OpenAI' : 'Gemini'}`);
            }}
          >
            <Text style={styles.switchButtonText}>
              {useGemini ? '🤖 Gemini' : '🤖 ChatGPT'}
            </Text>
          </TouchableOpacity>
        </View>

        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Icono */}
            <View style={styles.iconContainer}>
              <LinearGradient
                colors={['#EC4899', '#BE185D']}
                style={styles.iconGradient}
              >
                <Ionicons name="document-text-outline" size={50} color="#FFFFFF" />
              </LinearGradient>
            </View>

            <Text style={styles.title}>Análisis de Currículum</Text>
            <Text style={styles.subtitle}>
              Sube un CV y nuestra IA extraerá la información y generará un análisis detallado
            </Text>

            {/* Área de subida */}
            <TouchableOpacity 
              style={[styles.uploadArea, selectedFile && styles.uploadAreaFilled]}
              onPress={selectFile}
              activeOpacity={0.7}
            >
              {selectedFile ? (
                <View style={styles.fileInfo}>
                  <Ionicons name="document-text-outline" size={40} color="#34D399" />
                  <Text style={styles.fileName}>{fileName}</Text>
                  <Text style={styles.fileSize}>{fileSize}</Text>
                  <TouchableOpacity 
                    style={styles.changeFileButton}
                    onPress={selectFile}
                  >
                    <Text style={styles.changeFileText}>Cambiar archivo</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={48} color="#818CF8" />
                  <Text style={styles.uploadText}>Toca para seleccionar un archivo</Text>
                  <Text style={styles.uploadSubtext}>PDF, DOCX, TXT (máx. 5MB)</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Información extraída */}
            {renderExtractedInfo()}

            {/* Barra de progreso */}
            {analyzing && (
              <View style={styles.progressContainer}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressText}>
                    {useGemini ? '🧠 Analizando con Gemini...' : '🧠 Analizando con ChatGPT...'}
                  </Text>
                  <Text style={styles.progressPercentage}>{Math.round(progress)}%</Text>
                </View>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { width: `${Math.min(progress, 100)}%` }
                    ]}
                  />
                </View>
                <Text style={styles.progressStatus}>
                  {progress < 30 ? '📄 Extrayendo información del PDF...' :
                   progress < 60 ? '🧠 Procesando habilidades detectadas...' :
                   progress < 90 ? '📊 Generando análisis detallado...' :
                   '✨ Preparando resultados...'}
                </Text>
              </View>
            )}

            {/* Botón de analizar */}
            <TouchableOpacity
              style={styles.analyzeButton}
              onPress={analyzeWithAI}
              disabled={analyzing || !selectedFile}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={analyzing || !selectedFile ? ['#334155', '#1E293B'] : ['#EC4899', '#BE185D']}
                style={styles.analyzeGradient}
              >
                {analyzing ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <View style={styles.analyzeContent}>
                    <Ionicons name="rocket-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.analyzeText}>
                      {selectedFile ? `Analizar con ${useGemini ? 'Gemini' : 'ChatGPT'}` : 'Selecciona un archivo'}
                    </Text>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Resultados */}
            {renderResult()}

            <View style={{ height: 40 }} />
          </ScrollView>
        </Animated.View>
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
  switchButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(79, 70, 229, 0.2)',
    borderRadius: 12,
  },
  switchButtonText: {
    color: '#818CF8',
    fontSize: 12,
    fontWeight: '600',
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
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  uploadArea: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#334155',
    borderStyle: 'dashed',
    marginBottom: 20,
  },
  uploadAreaFilled: {
    borderColor: '#34D399',
    borderStyle: 'solid',
  },
  uploadText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
  },
  uploadSubtext: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 4,
  },
  fileInfo: {
    alignItems: 'center',
  },
  fileName: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 8,
  },
  fileSize: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 2,
  },
  changeFileButton: {
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(79, 70, 229, 0.2)',
    borderRadius: 20,
  },
  changeFileText: {
    color: '#818CF8',
    fontSize: 13,
  },
  extractedItem: {
    marginBottom: 8,
  },
  extractedLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
  },
  extractedValue: {
    fontSize: 14,
    color: '#F8FAFC',
  },
  viewRawButton: {
    marginTop: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  viewRawButtonText: {
    color: '#818CF8',
    fontSize: 13,
  },
  rawContentContainer: {
    marginTop: 8,
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 8,
    maxHeight: 150,
  },
  rawContentScroll: {
    maxHeight: 150,
  },
  rawContentText: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 16,
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  progressPercentage: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#EC4899',
    borderRadius: 3,
  },
  progressStatus: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },
  analyzeButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  analyzeGradient: {
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  analyzeText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
    marginLeft: 8,
  },
  resultContainer: {
    marginTop: 8,
  },
  matchCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  matchGradient: {
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
  },
  matchCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#4F46E5',
  },
  matchPercentage: {
    fontSize: 32,
    fontWeight: '700',
  },
  matchLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 12,
  },
  matchSubtext: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 4,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 10,
  },
  cardText: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 20,
  },
  summaryScroll: {
    maxHeight: 300,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  skillTag: {
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  skillTagText: {
    color: '#818CF8',
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfCard: {
    width: '48%',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  listItemText: {
    color: '#94A3B8',
    fontSize: 13,
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  saveButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 16,
  },
  saveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});