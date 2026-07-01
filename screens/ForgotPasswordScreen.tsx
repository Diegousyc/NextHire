// screens/ForgotPasswordScreen.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
  StatusBar,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [focused, setFocused] = useState(false);
  
  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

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

    // Animación de pulso para el icono
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleSendReset = () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Por favor ingresa tu correo electrónico');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Por favor ingresa un correo válido');
      return;
    }

    setLoading(true);

    // Animación de carga
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    setTimeout(() => {
      setLoading(false);
      setEmailSent(true);
      rotateAnim.stopAnimation();
      
      Alert.alert(
        '✅ ¡Correo enviado!',
        'Hemos enviado un enlace de recuperación a tu correo electrónico. Por favor revisa tu bandeja de entrada y carpeta de spam.',
        [
          {
            text: 'Entendido',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    }, 2000);
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const pulse = pulseAnim.interpolate({
    inputRange: [1, 1.05],
    outputRange: [1, 1.05],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <LinearGradient
          colors={['#0F172A', '#1E293B']}
          style={styles.gradientBackground}
        >
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Animated.View 
              style={[
                styles.content,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateY: slideAnim },
                    { scale: scaleAnim }
                  ]
                }
              ]}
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
                <Text style={styles.headerTitle}>Recuperar Contraseña</Text>
                <View style={{ width: 40 }} />
              </View>

              {/* Icono animado con pulso */}
              <View style={styles.iconContainer}>
                <Animated.View style={[styles.iconCircle, { transform: [{ scale: pulse }] }]}>
                  <Animated.View style={[styles.iconCircle, { transform: [{ rotate }] }]}>
                    <LinearGradient
                      colors={['#4F46E5', '#7C3AED']}
                      style={styles.iconGradient}
                    >
                      <Ionicons name="lock-closed-outline" size={44} color="#FFFFFF" />
                    </LinearGradient>
                  </Animated.View>
                </Animated.View>
                
                {emailSent && (
                  <View style={styles.successBadge}>
                    <Ionicons name="checkmark-circle" size={28} color="#34D399" />
                  </View>
                )}
              </View>

              <Text style={styles.title}>¿Olvidaste tu contraseña?</Text>
              <Text style={styles.subtitle}>
                No te preocupes, te ayudamos a recuperarla. Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
              </Text>

              {/* Campo de email */}
              <View style={[
                styles.inputContainer,
                focused && styles.inputContainerFocused,
                email.length > 0 && styles.inputContainerFilled
              ]}>
                <Ionicons 
                  name="mail-outline" 
                  size={20} 
                  color={focused ? '#818CF8' : '#64748B'} 
                  style={styles.inputIcon} 
                />
                <TextInput
                  style={styles.input}
                  placeholder="correo@ejemplo.com"
                  placeholderTextColor="#64748B"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  editable={!loading}
                  
                />
                {email.length > 0 && (
                  <TouchableOpacity onPress={() => setEmail('')} style={styles.clearButton}>
                    <Ionicons name="close-circle" size={20} color="#64748B" />
                  </TouchableOpacity>
                )}
                {email.length > 0 && email.includes('@') && email.includes('.') && (
                  <Ionicons name="checkmark-circle" size={20} color="#34D399" />
                )}
              </View>

              {/* Botón de enviar */}
              <TouchableOpacity
                onPress={handleSendReset}
                disabled={loading}
                activeOpacity={0.8}
                style={styles.sendButtonWrapper}
              >
                <LinearGradient
                  colors={loading ? ['#334155', '#1E293B'] : ['#4F46E5', '#7C3AED']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.sendButton}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <View style={styles.sendButtonContent}>
                      <Text style={styles.sendButtonText}>Enviar enlace de recuperación</Text>
                      <Ionicons name="arrow-forward-outline" size={20} color="#FFFFFF" />
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Tarjeta de ayuda */}
              <View style={styles.helpCard}>
                <View style={styles.helpIconContainer}>
                  <Ionicons name="information-circle" size={22} color="#818CF8" />
                </View>
                <View style={styles.helpContent}>
                  <Text style={styles.helpTitle}>¿No recibiste el correo?</Text>
                  <Text style={styles.helpText}>
                    Revisa tu bandeja de spam o correo no deseado. Si aún no lo encuentras, intenta nuevamente.
                  </Text>
                </View>
              </View>

              {/* Enlace para volver al login */}
              <TouchableOpacity 
                style={styles.backToLogin}
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back-outline" size={16} color="#818CF8" />
                <Text style={styles.backToLoginText}>Volver al inicio de sesión</Text>
              </TouchableOpacity>

              {/* Separador decorativo */}
              <View style={styles.decorativeLine}>
                <View style={styles.line} />
                <Text style={styles.decorativeText}>NEXTHIRE</Text>
                <View style={styles.line} />
              </View>
            </Animated.View>
          </ScrollView>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  keyboardView: {
    flex: 1,
  },
  gradientBackground: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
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
    letterSpacing: 0.5,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  iconGradient: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successBadge: {
    position: 'absolute',
    bottom: -5,
    right: width / 2 - 50,
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  inputContainerFocused: {
    borderColor: '#818CF8',
    shadowColor: '#4F46E5',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  inputContainerFilled: {
    borderColor: '#34D399',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 15,
    color: '#F8FAFC',
  },
  clearButton: {
    padding: 4,
  },
  sendButtonWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 16,
  },
  sendButton: {
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  sendButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginRight: 8,
  },
  helpCard: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  helpIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  helpContent: {
    flex: 1,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  helpText: {
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 18,
  },
  backToLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  backToLoginText: {
    fontSize: 15,
    color: '#818CF8',
    fontWeight: '500',
    marginLeft: 8,
  },
  decorativeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#334155',
  },
  decorativeText: {
    fontSize: 11,
    color: '#64748B',
    paddingHorizontal: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
});