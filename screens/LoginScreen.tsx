// screens/LoginScreen.tsx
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Datos de prueba
  const USERS = {
    admin: { username: 'admin', password: 'admin123', role: 'admin' },
    empresa: { username: 'empresa', password: 'empresa123', role: 'empresa' },
    candidato: { username: 'candidato', password: 'candidato123', role: 'candidato' },
  };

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

    // Animación de pulso para el logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Ingresa usuario y contraseña');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const user = Object.values(USERS).find(
        (u) => u.username === username && u.password === password
      );

      if (user) {
        const dashboards = {
          admin: 'Admin',
          empresa: 'Empresa',
          candidato: 'Candidato',
        };
        navigation.replace(dashboards[user.role as keyof typeof dashboards]);
      } else {
        Alert.alert('Error', 'Usuario o contraseña incorrectos');
      }
      setLoading(false);
    }, 800);
  };

  const pulse = pulseAnim.interpolate({
    inputRange: [1, 1.05],
    outputRange: [1, 1.05],
  });

  const getInputStyle = (fieldName: string) => {
    const isFocused = focused === fieldName;
    const hasValue = fieldName === 'username' ? username.length > 0 : password.length > 0;
    
    return [
      styles.inputContainer,
      isFocused && styles.inputContainerFocused,
      hasValue && styles.inputContainerFilled,
    ];
  };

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
          <View style={styles.container}>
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
              {/* Logo y título con animación de pulso */}
              <View style={styles.header}>
                <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulse }] }]}>
                  <LinearGradient
                    colors={['#4F46E5', '#7C3AED']}
                    style={styles.logoGradient}
                  >
                    <Ionicons name="briefcase-outline" size={50} color="#FFFFFF" />
                  </LinearGradient>
                </Animated.View>
                <Text style={styles.title}>Nexthire</Text>
                <Text style={styles.subtitle}>Plataforma de reclutamiento</Text>
              </View>

              {/* Formulario */}
              <View style={styles.form}>
                <View style={getInputStyle('username')}>
                  <Ionicons 
                    name="person-outline" 
                    size={20} 
                    color={focused === 'username' ? '#818CF8' : '#64748B'} 
                    style={styles.inputIcon} 
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Usuario"
                    placeholderTextColor="#64748B"
                    value={username}
                    onChangeText={setUsername}
                    onFocus={() => setFocused('username')}
                    onBlur={() => setFocused(null)}
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>

                <View style={getInputStyle('password')}>
                  <Ionicons 
                    name="lock-closed-outline" 
                    size={20} 
                    color={focused === 'password' ? '#818CF8' : '#64748B'} 
                    style={styles.inputIcon} 
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    placeholderTextColor="#64748B"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    editable={!loading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                    disabled={loading}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                      size={20}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={loading ? ['#334155', '#1E293B'] : ['#4F46E5', '#7C3AED']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.loginGradient}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <View style={styles.loginButtonContent}>
                        <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
                        <Ionicons name="arrow-forward-outline" size={20} color="#FFFFFF" />
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.forgotPassword}
                  onPress={() => navigation.navigate('ForgotPassword')}
                >
                  <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
                </TouchableOpacity>
              </View>

              {/* Footer */}
              <View style={styles.footer}>
                <Text style={styles.footerText}>¿No tienes cuenta?</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                  <Text style={styles.footerLink}>Regístrate</Text>
                </TouchableOpacity>
              </View>

              {/* Versión de la app */}
              <View style={styles.decorativeLine}>
                <View style={styles.line} />
                <Text style={styles.decorativeText}>NEXTHIRE</Text>
                <View style={styles.line} />
              </View>

              <Text style={styles.version}>v1.0.0</Text>
            </Animated.View>
          </View>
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
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingVertical: 40,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
    marginBottom: 16,
  },
  logoGradient: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F8FAFC',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 4,
  },
  form: {
    marginBottom: 20,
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
    fontSize: 16,
    color: '#F8FAFC',
  },
  eyeButton: {
    padding: 8,
  },
  loginButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    marginTop: 8,
  },
  loginGradient: {
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loginButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginRight: 8,
  },
  forgotPassword: {
    marginTop: 16,
    alignItems: 'center',
  },
  forgotPasswordText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    fontSize: 14,
    color: '#94A3B8',
    marginRight: 4,
  },
  footerLink: {
    fontSize: 14,
    color: '#818CF8',
    fontWeight: '600',
  },
  decorativeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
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
  version: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 12,
    marginTop: 8,
  },
});