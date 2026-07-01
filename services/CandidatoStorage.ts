// services/CandidatoStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Candidato {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  match: number;
  status: 'Activo' | 'Inactivo' | 'Suspendido';
  avatar: string;
  skills: string[];
  experience: string;
  education: string;
  location?: string;
  cvFile?: string;
  analyzedAt?: string;
  source?: 'manual' | 'cv_analysis';
}

const STORAGE_KEY = '@candidatos';

// Obtener todos los candidatos
export const getCandidatos = async (): Promise<Candidato[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    return [];
  } catch (error) {
    console.error('Error cargando candidatos:', error);
    return [];
  }
};

// Guardar candidatos
export const saveCandidatos = async (candidatos: Candidato[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(candidatos));
    console.log('✅ Candidatos guardados:', candidatos.length);
  } catch (error) {
    console.error('Error guardando candidatos:', error);
    throw error;
  }
};

// Agregar un candidato
export const addCandidato = async (candidato: Omit<Candidato, 'id'>): Promise<Candidato> => {
  try {
    const candidatos = await getCandidatos();
    
    const newCandidato: Candidato = {
      ...candidato,
      id: `cand_${Date.now()}`,
    };
    
    const updated = [...candidatos, newCandidato];
    await saveCandidatos(updated);
    
    console.log('✅ Candidato agregado:', newCandidato.name);
    return newCandidato;
  } catch (error) {
    console.error('Error agregando candidato:', error);
    throw error;
  }
};

// Eliminar un candidato
export const deleteCandidato = async (id: string): Promise<boolean> => {
  try {
    const candidatos = await getCandidatos();
    const filtered = candidatos.filter(c => c.id !== id);
    
    if (filtered.length === candidatos.length) {
      console.log('❌ Candidato no encontrado');
      return false;
    }
    
    await saveCandidatos(filtered);
    console.log('✅ Candidato eliminado');
    return true;
  } catch (error) {
    console.error('Error eliminando candidato:', error);
    return false;
  }
};

// Actualizar un candidato
export const updateCandidato = async (id: string, data: Partial<Candidato>): Promise<Candidato | null> => {
  try {
    const candidatos = await getCandidatos();
    const index = candidatos.findIndex(c => c.id === id);
    
    if (index === -1) {
      console.log('❌ Candidato no encontrado');
      return null;
    }
    
    const updated = { ...candidatos[index], ...data };
    candidatos[index] = updated;
    await saveCandidatos(candidatos);
    
    console.log('✅ Candidato actualizado:', updated.name);
    return updated;
  } catch (error) {
    console.error('Error actualizando candidato:', error);
    return null;
  }
};

// Obtener un candidato por ID
export const getCandidatoById = async (id: string): Promise<Candidato | null> => {
  try {
    const candidatos = await getCandidatos();
    return candidatos.find(c => c.id === id) || null;
  } catch (error) {
    console.error('Error obteniendo candidato:', error);
    return null;
  }
};

// Inicializar con datos de ejemplo (opcional)
export const initializeCandidatos = async (): Promise<void> => {
  try {
    const existing = await getCandidatos();
    if (existing.length === 0) {
      const sampleCandidatos: Candidato[] = [
        {
          id: 'cand_1',
          name: 'Carlos Álvarez',
          email: 'carlos.alvarez@email.com',
          phone: '+52 55 1234 5678',
          position: 'React Native Developer',
          match: 92,
          status: 'Activo',
          avatar: 'CA',
          skills: ['React Native', 'TypeScript', 'JavaScript', 'Redux'],
          experience: '5 años en desarrollo mobile con React Native',
          education: 'Ingeniería en Tecnologías Computacionales',
          location: 'Ciudad de México',
          source: 'manual',
          analyzedAt: new Date().toISOString(),
        },
        {
          id: 'cand_2',
          name: 'Ana Martínez',
          email: 'ana.martinez@email.com',
          phone: '+52 55 8765 4321',
          position: 'Product Designer',
          match: 85,
          status: 'Activo',
          avatar: 'AM',
          skills: ['Figma', 'Adobe XD', 'UX Research'],
          experience: '4 años en diseño UX/UI',
          education: 'Diseño Industrial - UNAM',
          location: 'Guadalajara',
          source: 'manual',
          analyzedAt: new Date().toISOString(),
        },
      ];
      
      await saveCandidatos(sampleCandidatos);
      console.log('📦 Candidatos de ejemplo inicializados');
    }
  } catch (error) {
    console.error('Error inicializando candidatos:', error);
  }
};