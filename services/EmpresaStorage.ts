// services/EmpresaStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Empresa {
  id: string;
  name: string;
  email: string;
  industry: string;
  employees: number;
  status: 'Activa' | 'Inactiva' | 'Pendiente';
  avatar: string;
  phone?: string;
  website?: string;
  description?: string;
  location?: string;
  createdAt?: string;
}

const STORAGE_KEY = '@empresas';
const INITIALIZED_KEY = '@empresas_initialized';

// Empresas de ejemplo
const EMPRESAS_EJEMPLO: Omit<Empresa, 'id' | 'createdAt'>[] = [
  {
    name: 'Google',
    email: 'contacto@google.com',
    phone: '+1 650 253 0000',
    industry: 'Tecnología',
    employees: 150000,
    location: 'Mountain View, California',
    website: 'www.google.com',
    description: 'Empresa líder en tecnología, servicios de internet y software. Conocida por su motor de búsqueda y productos innovadores.',
    status: 'Activa',
    avatar: 'GO',
  },
  {
    name: 'Microsoft',
    email: 'info@microsoft.com',
    phone: '+1 425 882 8080',
    industry: 'Software',
    employees: 220000,
    location: 'Redmond, Washington',
    website: 'www.microsoft.com',
    description: 'Corporación tecnológica multinacional dedicada al desarrollo de software, hardware y servicios en la nube.',
    status: 'Activa',
    avatar: 'MI',
  },
  {
    name: 'Amazon',
    email: 'contacto@amazon.com',
    phone: '+1 206 266 1000',
    industry: 'Comercio Electrónico',
    employees: 1500000,
    location: 'Seattle, Washington',
    website: 'www.amazon.com',
    description: 'Empresa de comercio electrónico y servicios en la nube. Una de las compañías más grandes del mundo.',
    status: 'Activa',
    avatar: 'AM',
  },
  {
    name: 'Meta',
    email: 'info@meta.com',
    phone: '+1 650 543 4800',
    industry: 'Redes Sociales',
    employees: 80000,
    location: 'Menlo Park, California',
    website: 'www.meta.com',
    description: 'Empresa de tecnología que desarrolla productos que conectan a las personas, incluyendo Facebook, Instagram y WhatsApp.',
    status: 'Activa',
    avatar: 'ME',
  },
  {
    name: 'Apple',
    email: 'contacto@apple.com',
    phone: '+1 408 996 1010',
    industry: 'Electrónica',
    employees: 160000,
    location: 'Cupertino, California',
    website: 'www.apple.com',
    description: 'Empresa de tecnología que diseña, desarrolla y vende productos electrónicos, software y servicios en línea.',
    status: 'Activa',
    avatar: 'AP',
  },
  {
    name: 'Netflix',
    email: 'info@netflix.com',
    phone: '+1 408 540 3700',
    industry: 'Entretenimiento',
    employees: 12000,
    location: 'Los Gatos, California',
    website: 'www.netflix.com',
    description: 'Servicio de streaming por suscripción que ofrece una amplia variedad de series, películas y documentales.',
    status: 'Activa',
    avatar: 'NE',
  },
  {
    name: 'Tesla',
    email: 'contacto@tesla.com',
    phone: '+1 650 681 5000',
    industry: 'Automotriz',
    employees: 100000,
    location: 'Austin, Texas',
    website: 'www.tesla.com',
    description: 'Empresa de vehículos eléctricos y energía limpia que acelera la transición hacia la energía sostenible.',
    status: 'Pendiente',
    avatar: 'TE',
  },
  {
    name: 'Spotify',
    email: 'info@spotify.com',
    phone: '+46 8 123 4567',
    industry: 'Entretenimiento',
    employees: 8000,
    location: 'Estocolmo, Suecia',
    website: 'www.spotify.com',
    description: 'Servicio de música en streaming que ofrece acceso a millones de canciones, podcasts y videos.',
    status: 'Activa',
    avatar: 'SP',
  },
  {
    name: 'Uber',
    email: 'contacto@uber.com',
    phone: '+1 415 612 8582',
    industry: 'Transporte',
    employees: 30000,
    location: 'San Francisco, California',
    website: 'www.uber.com',
    description: 'Plataforma de transporte que conecta a conductores con pasajeros a través de una aplicación móvil.',
    status: 'Pendiente',
    avatar: 'UB',
  },
  {
    name: 'Airbnb',
    email: 'info@airbnb.com',
    phone: '+1 415 800 5959',
    industry: 'Hostelería',
    employees: 7000,
    location: 'San Francisco, California',
    website: 'www.airbnb.com',
    description: 'Plataforma de alojamiento que conecta a viajeros con anfitriones que ofrecen propiedades para alquilar.',
    status: 'Activa',
    avatar: 'AI',
  },
];

// Inicializar empresas de ejemplo (solo la primera vez)
export const initializeEmpresas = async (): Promise<void> => {
  try {
    const initialized = await AsyncStorage.getItem(INITIALIZED_KEY);
    
    if (!initialized) {
      console.log('📦 Inicializando empresas de ejemplo...');
      
      // Crear empresas con IDs y fechas
      const empresasConFecha = EMPRESAS_EJEMPLO.map((empresa, index) => ({
        ...empresa,
        id: `empresa_${Date.now()}_${index}`,
        createdAt: new Date(Date.now() - (index * 86400000)).toISOString(), // Fechas escalonadas
      }));
      
      await saveEmpresas(empresasConFecha);
      await AsyncStorage.setItem(INITIALIZED_KEY, 'true');
      
      console.log('✅ Empresas de ejemplo inicializadas:', empresasConFecha.length);
    }
  } catch (error) {
    console.error('❌ Error inicializando empresas:', error);
  }
};

// Guardar empresas en AsyncStorage
export const saveEmpresas = async (empresas: Empresa[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(empresas);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    console.log('✅ Empresas guardadas correctamente');
  } catch (error) {
    console.error('❌ Error guardando empresas:', error);
    throw error;
  }
};

// Obtener empresas de AsyncStorage
export const getEmpresas = async (): Promise<Empresa[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue !== null) {
      const empresas = JSON.parse(jsonValue);
      console.log('✅ Empresas cargadas:', empresas.length);
      return empresas;
    }
    console.log('📭 No hay empresas guardadas');
    return [];
  } catch (error) {
    console.error('❌ Error cargando empresas:', error);
    return [];
  }
};

// Agregar una nueva empresa
export const addEmpresa = async (empresa: Omit<Empresa, 'id' | 'createdAt'>): Promise<Empresa> => {
  try {
    const empresas = await getEmpresas();
    
    const newEmpresa: Empresa = {
      ...empresa,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    const updatedEmpresas = [...empresas, newEmpresa];
    await saveEmpresas(updatedEmpresas);
    
    console.log('✅ Empresa agregada:', newEmpresa.name);
    return newEmpresa;
  } catch (error) {
    console.error('❌ Error agregando empresa:', error);
    throw error;
  }
};

// Actualizar una empresa
export const updateEmpresa = async (id: string, updatedData: Partial<Empresa>): Promise<Empresa | null> => {
  try {
    const empresas = await getEmpresas();
    const index = empresas.findIndex(e => e.id === id);
    
    if (index === -1) {
      console.log('❌ Empresa no encontrada');
      return null;
    }
    
    const updatedEmpresa = { ...empresas[index], ...updatedData };
    empresas[index] = updatedEmpresa;
    await saveEmpresas(empresas);
    
    console.log('✅ Empresa actualizada:', updatedEmpresa.name);
    return updatedEmpresa;
  } catch (error) {
    console.error('❌ Error actualizando empresa:', error);
    throw error;
  }
};

// Eliminar una empresa
export const deleteEmpresa = async (id: string): Promise<boolean> => {
  try {
    const empresas = await getEmpresas();
    const filteredEmpresas = empresas.filter(e => e.id !== id);
    
    if (filteredEmpresas.length === empresas.length) {
      console.log('❌ Empresa no encontrada para eliminar');
      return false;
    }
    
    await saveEmpresas(filteredEmpresas);
    console.log('✅ Empresa eliminada');
    return true;
  } catch (error) {
    console.error('❌ Error eliminando empresa:', error);
    throw error;
  }
};

// Obtener una empresa por ID
export const getEmpresaById = async (id: string): Promise<Empresa | null> => {
  try {
    const empresas = await getEmpresas();
    const empresa = empresas.find(e => e.id === id);
    return empresa || null;
  } catch (error) {
    console.error('❌ Error obteniendo empresa:', error);
    return null;
  }
};

// Limpiar todas las empresas (para pruebas)
export const clearAllEmpresas = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    await AsyncStorage.removeItem(INITIALIZED_KEY);
    console.log('🗑️ Todas las empresas eliminadas');
  } catch (error) {
    console.error('❌ Error limpiando empresas:', error);
    throw error;
  }
};

// Resetear a empresas de ejemplo
export const resetEmpresas = async (): Promise<void> => {
  try {
    await clearAllEmpresas();
    await initializeEmpresas();
    console.log('🔄 Empresas reseteadas a ejemplo');
  } catch (error) {
    console.error('❌ Error reseteando empresas:', error);
    throw error;
  }
};