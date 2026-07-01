// services/VacanteStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Vacante {
  id: string;
  title: string;
  company: string;
  companyAvatar: string;
  location: string;
  applicants: number;
  status: 'Activa' | 'Pausada' | 'Cerrada';  // ✅ Solo estos 3 estados
  date: string;
  description?: string;
  requirements?: string[];
  salary?: string;
  employmentType?: string;
  modality?: string;
  postedBy?: string;
  createdAt?: string;
}

const STORAGE_KEY = '@vacantes';
const INITIALIZED_KEY = '@vacantes_initialized';

// Vacantes de ejemplo - TODOS CON ESTADOS VÁLIDOS
const VACANTES_EJEMPLO: Omit<Vacante, 'id' | 'createdAt'>[] = [
  {
    title: 'Senior React Native Developer',
    company: 'Google',
    companyAvatar: 'GO',
    location: 'Remoto',
    applicants: 24,
    status: 'Activa',  // ✅ Válido
    date: 'Hace 2 días',
    description: 'Buscamos un desarrollador React Native con experiencia en aplicaciones de gran escala.',
    requirements: ['React Native', 'TypeScript', 'JavaScript', 'Redux', 'Node.js'],
    salary: '$60,000 - $80,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Remoto',
    postedBy: 'Google HR',
  },
  {
    title: 'Product Designer',
    company: 'Meta',
    companyAvatar: 'ME',
    location: 'Ciudad de México',
    applicants: 18,
    status: 'Activa',  // ✅ Válido
    date: 'Hace 4 días',
    description: 'Buscamos un Product Designer con experiencia en diseño de productos digitales.',
    requirements: ['Figma', 'Adobe XD', 'UX Research', 'Prototipado'],
    salary: '$50,000 - $70,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Híbrido',
    postedBy: 'Meta HR',
  },
  {
    title: 'DevOps Engineer',
    company: 'Amazon',
    companyAvatar: 'AM',
    location: 'Remoto',
    applicants: 12,
    status: 'Pausada',  // ✅ Válido
    date: 'Hace 1 semana',
    description: 'Buscamos un DevOps Engineer para gestionar y optimizar la infraestructura.',
    requirements: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Python'],
    salary: '$70,000 - $90,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Remoto',
    postedBy: 'Amazon HR',
  },
  {
    title: 'Marketing Manager',
    company: 'Microsoft',
    companyAvatar: 'MI',
    location: 'Guadalajara',
    applicants: 9,
    status: 'Cerrada',  // ✅ Válido
    date: 'Hace 2 semanas',
    description: 'Buscamos un Marketing Manager con experiencia en estrategias digitales.',
    requirements: ['Marketing Digital', 'SEO/SEM', 'Analytics', 'Liderazgo'],
    salary: '$45,000 - $60,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Presencial',
    postedBy: 'Microsoft HR',
  },
  {
    title: 'Data Scientist',
    company: 'Netflix',
    companyAvatar: 'NE',
    location: 'Remoto',
    applicants: 15,
    status: 'Activa',  // ✅ Válido
    date: 'Hace 3 días',
    description: 'Buscamos un Data Scientist para analizar datos y generar insights.',
    requirements: ['Python', 'SQL', 'Machine Learning', 'Estadística', 'TensorFlow'],
    salary: '$65,000 - $85,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Remoto',
    postedBy: 'Netflix HR',
  },
  {
    title: 'Frontend Engineer',
    company: 'Spotify',
    companyAvatar: 'SP',
    location: 'Remoto',
    applicants: 20,
    status: 'Activa',  // ✅ Válido
    date: 'Hace 5 días',
    description: 'Buscamos un Frontend Engineer con experiencia en React.',
    requirements: ['React', 'TypeScript', 'CSS', 'HTML', 'Webpack'],
    salary: '$50,000 - $70,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Remoto',
    postedBy: 'Spotify HR',
  },
  {
    title: 'QA Engineer',
    company: 'Apple',
    companyAvatar: 'AP',
    location: 'Monterrey',
    applicants: 6,
    status: 'Pausada',  // ✅ Válido
    date: 'Hace 1 semana',
    description: 'Buscamos un QA Engineer con experiencia en pruebas automatizadas.',
    requirements: ['Selenium', 'Jest', 'Cypress', 'Manual Testing', 'Automation'],
    salary: '$40,000 - $55,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Híbrido',
    postedBy: 'Apple HR',
  },
  {
    title: 'UX Researcher',
    company: 'Airbnb',
    companyAvatar: 'AI',
    location: 'Remoto',
    applicants: 8,
    status: 'Activa',  // ✅ Válido
    date: 'Hace 6 días',
    description: 'Buscamos un UX Researcher para entender las necesidades de los usuarios.',
    requirements: ['UX Research', 'User Testing', 'Figma', 'Análisis de datos'],
    salary: '$45,000 - $60,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Remoto',
    postedBy: 'Airbnb HR',
  },
  {
    title: 'Backend Developer',
    company: 'Uber',
    companyAvatar: 'UB',
    location: 'Ciudad de México',
    applicants: 14,
    status: 'Activa',  // ✅ Válido
    date: 'Hace 3 días',
    description: 'Buscamos un Backend Developer con experiencia en Node.js y microservicios.',
    requirements: ['Node.js', 'MongoDB', 'PostgreSQL', 'Microservicios', 'AWS'],
    salary: '$55,000 - $75,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Híbrido',
    postedBy: 'Uber HR',
  },
  {
    title: 'Security Analyst',
    company: 'Tesla',
    companyAvatar: 'TE',
    location: 'Remoto',
    applicants: 5,
    status: 'Pausada',  // ✅ Válido (cambiado de 'Pendiente' a 'Pausada')
    date: 'Hace 2 días',
    description: 'Buscamos un Security Analyst para proteger los sistemas y datos.',
    requirements: ['Ciberseguridad', 'Firewall', 'Penetration Testing', 'SIEM'],
    salary: '$60,000 - $80,000 USD',
    employmentType: 'Tiempo completo',
    modality: 'Remoto',
    postedBy: 'Tesla HR',
  },
];

// Inicializar vacantes de ejemplo
export const initializeVacantes = async (): Promise<void> => {
  try {
    const initialized = await AsyncStorage.getItem(INITIALIZED_KEY);
    
    if (!initialized) {
      console.log('📦 Inicializando vacantes de ejemplo...');
      
      const vacantesConFecha = VACANTES_EJEMPLO.map((vacante, index) => ({
        ...vacante,
        id: `vacante_${Date.now()}_${index}`,
        createdAt: new Date(Date.now() - (index * 86400000)).toISOString(),
      }));
      
      await saveVacantes(vacantesConFecha);
      await AsyncStorage.setItem(INITIALIZED_KEY, 'true');
      
      console.log('✅ Vacantes de ejemplo inicializadas:', vacantesConFecha.length);
    }
  } catch (error) {
    console.error('❌ Error inicializando vacantes:', error);
  }
};

// Guardar vacantes
export const saveVacantes = async (vacantes: Vacante[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(vacantes);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    console.log('✅ Vacantes guardadas correctamente');
  } catch (error) {
    console.error('❌ Error guardando vacantes:', error);
    throw error;
  }
};

// Obtener vacantes
export const getVacantes = async (): Promise<Vacante[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue !== null) {
      const vacantes = JSON.parse(jsonValue);
      console.log('✅ Vacantes cargadas:', vacantes.length);
      return vacantes;
    }
    console.log('📭 No hay vacantes guardadas');
    return [];
  } catch (error) {
    console.error('❌ Error cargando vacantes:', error);
    return [];
  }
};

// Agregar una nueva vacante
export const addVacante = async (vacante: Omit<Vacante, 'id' | 'createdAt'>): Promise<Vacante> => {
  try {
    const vacantes = await getVacantes();
    
    const newVacante: Vacante = {
      ...vacante,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    const updatedVacantes = [...vacantes, newVacante];
    await saveVacantes(updatedVacantes);
    
    console.log('✅ Vacante agregada:', newVacante.title);
    return newVacante;
  } catch (error) {
    console.error('❌ Error agregando vacante:', error);
    throw error;
  }
};

// Eliminar una vacante
export const deleteVacante = async (id: string): Promise<boolean> => {
  try {
    const vacantes = await getVacantes();
    const filteredVacantes = vacantes.filter(v => v.id !== id);
    
    if (filteredVacantes.length === vacantes.length) {
      console.log('❌ Vacante no encontrada para eliminar');
      return false;
    }
    
    await saveVacantes(filteredVacantes);
    console.log('✅ Vacante eliminada');
    return true;
  } catch (error) {
    console.error('❌ Error eliminando vacante:', error);
    throw error;
  }
};