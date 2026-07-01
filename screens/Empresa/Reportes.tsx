// screens/Admin/Reportes.tsx
import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  RefreshControl,
  Dimensions,
  Alert,
  ActivityIndicator,
  Animated,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { getVacantes, Vacante } from '../../services/VacanteStorage';
import { getEmpresas, Empresa } from '../../services/EmpresaStorage';
import { getCandidatos, Candidato } from '../../services/CandidatoStorage';

const { width } = Dimensions.get('window');

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  color: string;
  subtitle?: string;
  trend?: string;
  trendUp?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ 
  icon, 
  label, 
  value, 
  color, 
  subtitle, 
  trend, 
  trendUp 
}) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={28} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
    {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    {trend && (
      <View style={styles.statTrend}>
        <Ionicons 
          name={trendUp ? 'arrow-up-outline' : 'arrow-down-outline'} 
          size={14} 
          color={trendUp ? '#34D399' : '#EF4444'} 
        />
        <Text style={[styles.statTrendText, { color: trendUp ? '#34D399' : '#EF4444' }]}>
          {trend}
        </Text>
      </View>
    )}
  </View>
);

interface BarItemProps {
  label: string;
  value: number;
  color: string;
  maxValue: number;
}

const BarItem: React.FC<BarItemProps> = ({ label, value, color, maxValue }) => {
  const widthAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: (value / maxValue) * 100,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [value, maxValue]);

  return (
    <View style={styles.barItem}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barContainer}>
        <Animated.View 
          style={[
            styles.barFill, 
            { 
              width: widthAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%']
              }),
              backgroundColor: color 
            }
          ]} 
        />
      </View>
      <Text style={styles.barValue}>{value}</Text>
    </View>
  );
};

export default function Reportes({ navigation }: any) {
  const [vacantes, setVacantes] = useState<Vacante[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [periodo, setPeriodo] = useState<'semanal' | 'mensual' | 'anual'>('mensual');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const [v, e, c] = await Promise.all([
        getVacantes(),
        getEmpresas(),
        getCandidatos(),
      ]);
      setVacantes(v);
      setEmpresas(e);
      setCandidatos(c);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const generarReporte = () => {
    const totalVacantes = vacantes.length;
    const vacantesActivas = vacantes.filter(v => v.status === 'Activa').length;
    const vacantesPausadas = vacantes.filter(v => v.status === 'Pausada').length;
    const vacantesCerradas = vacantes.filter(v => v.status === 'Cerrada').length;
    const totalEmpresas = empresas.length;
    const totalCandidatos = candidatos.length;
    const candidatosActivos = candidatos.filter(c => c.status === 'Activo').length;
    const matchPromedio = Math.round(candidatos.reduce((acc, c) => acc + c.match, 0) / (candidatos.length || 1));
    
    const fecha = new Date().toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return {
      fecha,
      totalVacantes,
      vacantesActivas,
      vacantesPausadas,
      vacantesCerradas,
      totalEmpresas,
      totalCandidatos,
      candidatosActivos,
      matchPromedio,
    };
  };

  const descargarReporte = async () => {
    setDownloading(true);
    
    try {
      const reporte = generarReporte();
      
      const contenido = `
╔══════════════════════════════════════════════════════════════╗
║                    NEXTHIRE - REPORTE GENERAL               ║
╠══════════════════════════════════════════════════════════════╣
║  📅 Fecha: ${reporte.fecha}                                ║
║  📊 Período: ${periodo.charAt(0).toUpperCase() + periodo.slice(1)}   ║
╠══════════════════════════════════════════════════════════════╣
║                                                              ║
║  📈 RESUMEN GENERAL                                         ║
║  ─────────────────────────────────────────────────────────── ║
║                                                              ║
║  🏢 Empresas registradas:    ${reporte.totalEmpresas}                          ║
║  👥 Candidatos totales:      ${reporte.totalCandidatos}                          ║
║  📄 Vacantes totales:        ${reporte.totalVacantes}                          ║
║                                                              ║
║  📊 VACANTES POR ESTADO                                     ║
║  ─────────────────────────────────────────────────────────── ║
║                                                              ║
║  🟢 Activas:    ${reporte.vacantesActivas}                                    ║
║  🟡 Pausadas:   ${reporte.vacantesPausadas}                                    ║
║  🔴 Cerradas:   ${reporte.vacantesCerradas}                                    ║
║                                                              ║
║  👤 CANDIDATOS                                              ║
║  ─────────────────────────────────────────────────────────── ║
║                                                              ║
║  🟢 Activos:    ${reporte.candidatosActivos}                                    ║
║  🎯 Match promedio: ${reporte.matchPromedio}%                                    ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
      `;

      // Simular descarga
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert(
        '✅ Reporte generado',
        `Reporte del período ${periodo} generado correctamente.`,
        [
          { 
            text: 'Compartir', 
            onPress: () => {
              Share.share({
                message: contenido,
                title: `Reporte Nexthire - ${reporte.fecha}`,
              });
            }
          },
          { text: 'OK', style: 'cancel' },
        ]
      );
    } catch (error) {
      console.error('Error generando reporte:', error);
      Alert.alert('Error', 'No se pudo generar el reporte');
    } finally {
      setDownloading(false);
    }
  };

  const totalVacantes = vacantes.length;
  const vacantesActivas = vacantes.filter(v => v.status === 'Activa').length;
  const vacantesPausadas = vacantes.filter(v => v.status === 'Pausada').length;
  const vacantesCerradas = vacantes.filter(v => v.status === 'Cerrada').length;
  const totalEmpresas = empresas.length;
  const totalCandidatos = candidatos.length;
  const candidatosActivos = candidatos.filter(c => c.status === 'Activo').length;
  const matchPromedio = Math.round(candidatos.reduce((acc, c) => acc + c.match, 0) / (candidatos.length || 1));

  // Top 5 empresas con más vacantes
  const topEmpresas = empresas
    .map(e => ({
      ...e,
      vacantesCount: vacantes.filter(v => v.company === e.name).length
    }))
    .sort((a, b) => b.vacantesCount - a.vacantesCount)
    .slice(0, 5);

  const maxVacantes = topEmpresas.length > 0 ? topEmpresas[0].vacantesCount : 1;

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4F46E5" />
          <Text style={styles.loadingText}>Cargando datos...</Text>
        </View>
      </SafeAreaView>
    );
  }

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
          <Text style={styles.headerTitle}>Reportes</Text>
          <TouchableOpacity 
            style={styles.downloadButton}
            onPress={descargarReporte}
            disabled={downloading}
            activeOpacity={0.7}
          >
            {downloading ? (
              <ActivityIndicator size="small" color="#818CF8" />
            ) : (
              <>
                <Ionicons name="download-outline" size={20} color="#818CF8" />
                <Text style={styles.downloadButtonText}>PDF</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Selector de período */}
        <View style={styles.periodoSelector}>
          <Text style={styles.periodoLabel}>Período:</Text>
          <View style={styles.periodoButtons}>
            {(['semanal', 'mensual', 'anual'] as const).map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.periodoButton,
                  periodo === p && styles.periodoButtonActive,
                ]}
                onPress={() => setPeriodo(p)}
              >
                <Text
                  style={[
                    styles.periodoButtonText,
                    periodo === p && styles.periodoButtonTextActive,
                  ]}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false} 
          style={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#4F46E5"
              colors={['#4F46E5']}
            />
          }
        >
          {/* Resumen General */}
          <View style={styles.summaryCard}>
            <LinearGradient
              colors={['#1E293B', '#0F172A']}
              style={styles.summaryGradient}
            >
              <View style={styles.summaryHeader}>
                <Text style={styles.summaryTitle}>Resumen General</Text>
                <View style={styles.summaryDate}>
                  <Ionicons name="calendar-outline" size={14} color="#64748B" />
                  <Text style={styles.summaryDateText}>
                    {new Date().toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </Text>
                </View>
              </View>
              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryNumber}>{totalVacantes}</Text>
                  <Text style={styles.summaryLabel}>Vacantes</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryNumber}>{totalEmpresas}</Text>
                  <Text style={styles.summaryLabel}>Empresas</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryNumber}>{totalCandidatos}</Text>
                  <Text style={styles.summaryLabel}>Candidatos</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Estadísticas */}
          <View style={styles.statsGrid}>
            <StatCard
              icon="briefcase-outline"
              label="Vacantes Activas"
              value={vacantesActivas}
              color="#4F46E5"
              subtitle={`de ${totalVacantes} totales`}
              trend={`${totalVacantes > 0 ? Math.round((vacantesActivas / totalVacantes) * 100) : 0}%`}
              trendUp={true}
            />
            <StatCard
              icon="business-outline"
              label="Empresas Activas"
              value={empresas.filter(e => e.status === 'Activa').length}
              color="#8B5CF6"
              subtitle={`de ${totalEmpresas} totales`}
            />
            <StatCard
              icon="people-outline"
              label="Candidatos Activos"
              value={candidatosActivos}
              color="#34D399"
              subtitle={`de ${totalCandidatos} totales`}
              trend={`${totalCandidatos > 0 ? Math.round((candidatosActivos / totalCandidatos) * 100) : 0}%`}
              trendUp={true}
            />
            <StatCard
              icon="stats-chart-outline"
              label="Match Promedio"
              value={`${matchPromedio}%`}
              color="#EC4899"
              subtitle="Coincidencia general"
            />
          </View>

          {/* Vacantes por Estado - Gráfico de barras */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vacantes por Estado</Text>
            <View style={styles.barsContainer}>
              <BarItem 
                label="Activas" 
                value={vacantesActivas} 
                color="#34D399" 
                maxValue={Math.max(vacantesActivas, vacantesPausadas, vacantesCerradas, 1)} 
              />
              <BarItem 
                label="Pausadas" 
                value={vacantesPausadas} 
                color="#F59E0B" 
                maxValue={Math.max(vacantesActivas, vacantesPausadas, vacantesCerradas, 1)} 
              />
              <BarItem 
                label="Cerradas" 
                value={vacantesCerradas} 
                color="#EF4444" 
                maxValue={Math.max(vacantesActivas, vacantesPausadas, vacantesCerradas, 1)} 
              />
            </View>
          </View>

          {/* Top Empresas */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Top Empresas con más Vacantes</Text>
            {topEmpresas.length > 0 ? (
              topEmpresas.map((empresa, index) => (
                <View key={empresa.id} style={styles.topItem}>
                  <Text style={styles.topRank}>#{index + 1}</Text>
                  <Text style={styles.topName}>{empresa.name}</Text>
                  <View style={styles.topBar}>
                    <View 
                      style={[
                        styles.topBarFill, 
                        { 
                          width: `${(empresa.vacantesCount / maxVacantes) * 100}%`,
                          backgroundColor: ['#4F46E5', '#8B5CF6', '#EC4899', '#34D399', '#F59E0B'][index % 5]
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.topCount}>{empresa.vacantesCount}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyTopText}>No hay empresas con vacantes</Text>
            )}
          </View>

          {/* Botón para generar reporte completo */}
          <TouchableOpacity 
            style={styles.generateButton}
            onPress={descargarReporte}
            disabled={downloading}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={downloading ? ['#334155', '#1E293B'] : ['#4F46E5', '#7C3AED']}
              style={styles.generateGradient}
            >
              {downloading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="download-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.generateText}>Descargar Reporte Completo</Text>
                </>
              )}
            </LinearGradient>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 16,
    marginTop: 12,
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
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
  },
  downloadButtonText: {
    color: '#818CF8',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  periodoSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  periodoLabel: {
    color: '#94A3B8',
    fontSize: 14,
    marginRight: 12,
  },
  periodoButtons: {
    flexDirection: 'row',
  },
  periodoButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    marginRight: 6,
  },
  periodoButtonActive: {
    backgroundColor: 'rgba(79, 70, 229, 0.2)',
    borderColor: '#4F46E5',
  },
  periodoButtonText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  periodoButtonTextActive: {
    color: '#818CF8',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  summaryCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  summaryGradient: {
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  summaryDate: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryDateText: {
    color: '#64748B',
    fontSize: 12,
    marginLeft: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  summaryLabel: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#334155',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  statLabel: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  statSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  statTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statTrendText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 2,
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
  barsContainer: {
    marginTop: 4,
  },
  barItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  barLabel: {
    fontSize: 13,
    color: '#94A3B8',
    width: 70,
  },
  barContainer: {
    flex: 1,
    height: 20,
    backgroundColor: '#334155',
    borderRadius: 10,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  barFill: {
    height: '100%',
    borderRadius: 10,
  },
  barValue: {
    fontSize: 13,
    color: '#F8FAFC',
    fontWeight: '600',
    width: 30,
    textAlign: 'right',
  },
  topItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  topRank: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4F46E5',
    width: 35,
  },
  topName: {
    fontSize: 14,
    color: '#F8FAFC',
    flex: 1,
  },
  topBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  topBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  topCount: {
    fontSize: 13,
    color: '#F8FAFC',
    fontWeight: '600',
    width: 30,
    textAlign: 'right',
  },
  emptyTopText: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
  generateButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
  },
  generateGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  generateText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});