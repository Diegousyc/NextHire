// config/authConfig.js

export const USERS = {
  admin: {
    id: 1,
    username: 'admin',
    password: 'admin123',
    email: 'admin@nexthire.com',
    role: 'admin',
    name: 'Administrador Nexthire',
    avatar: 'AD',
  },
  empresa: {
    id: 2,
    username: 'empresa',
    password: 'empresa123',
    email: 'empresa@nexthire.com',
    role: 'empresa',
    name: 'Nexthire Corp',
    avatar: 'NC',
    company: 'Nexthire',
  },
  candidato: {
    id: 3,
    username: 'candidato',
    password: 'candidato123',
    email: 'candidato@nexthire.com',
    role: 'candidato',
    name: 'Carlos Álvarez',
    avatar: 'CA',
  },
};

export const validateCredentials = (username, password) => {
  // Validar que los campos no estén vacíos
  if (!username || !password) {
    return {
      success: false,
      error: 'Usuario y contraseña son requeridos',
    };
  }

  // Buscar usuario por username y password
  const user = Object.values(USERS).find(
    (user) => user.username === username && user.password === password
  );

  if (user) {
    // Crear una copia del usuario sin la contraseña
    const { password: _, ...userWithoutPassword } = user;
    return {
      success: true,
      user: userWithoutPassword,
    };
  }

  return {
    success: false,
    error: 'Usuario o contraseña incorrectos',
  };
};

export const getDashboardByRole = (role) => {
  const dashboards = {
    admin: 'Admin',
    empresa: 'Empresa',
    candidato: 'Candidato',
  };
  
  return dashboards[role] || null;
};