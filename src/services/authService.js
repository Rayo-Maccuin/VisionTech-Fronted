import apiClient from './apiClient'
import { ROLES } from './roleService'

// Usuarios de demostración en localStorage
const DEMO_USERS = [
  {
    id: 1,
    email: 'admin@visiontech.com',
    password: 'admin123',
    name: 'Administrador',
    first_name: 'Admin',
    last_name: 'Sistema',
    phone: '+57 300 000 0000',
    address: 'Calle Principal 123',
    role: ROLES.ADMIN
  },
  {
    id: 2,
    email: 'mario.sosa@visiontech.com',
    password: 'medico123',
    name: 'Dr. Mario Sosa',
    first_name: 'Mario',
    last_name: 'Sosa',
    phone: '+57 300 111 1111',
    address: 'Consultorio 1',
    role: ROLES.MEDICO
  },
  {
    id: 3,
    email: 'camila.taborda@visiontech.com',
    password: 'medico123',
    name: 'Dra. Camila Taborda',
    first_name: 'Camila',
    last_name: 'Taborda',
    phone: '+57 300 222 2222',
    address: 'Consultorio 2',
    role: ROLES.MEDICO
  },
  {
    id: 4,
    email: 'recepcionista@visiontech.com',
    password: 'recepcionista123',
    name: 'Recepcionista',
    first_name: 'Sandra',
    last_name: 'López',
    phone: '+57 300 333 3333',
    address: 'Recepción',
    role: ROLES.RECEPCIONISTA
  },
  {
    id: 5,
    email: 'cliente@visiontech.com',
    password: 'cliente123',
    name: 'Cliente Prueba',
    first_name: 'Carlos',
    last_name: 'Rodríguez',
    phone: '+57 300 444 4444',
    address: 'Calle Secundaria 456',
    role: ROLES.CLIENTE
  }
];

const authService = {
  // Inicializar datos de demostración
  initializeDemoUsers: () => {
    const existingUsers = localStorage.getItem('demo_users');
    if (!existingUsers) {
      localStorage.setItem('demo_users', JSON.stringify(DEMO_USERS));
    }
  },

  // Login
  login: async (email, password) => {
    try {
      try {
        const response = await apiClient.post('/auth/login', { email, password })
        const data = response && response.data ? response.data : response

        if (data && data.success) {
          localStorage.setItem('authToken', data.token || data.authToken || '')
          localStorage.setItem('user', JSON.stringify(data.user || data))
          return { success: true, user: data.user || data }
        }

        return { success: false, message: data.message }
      } catch (apiError) {
        // Fallback a localStorage con demo users
        authService.initializeDemoUsers();
        const users = JSON.parse(localStorage.getItem('demo_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
          const { password, ...userWithoutPassword } = user;
          localStorage.setItem('authToken', 'demo_token_' + user.id);
          localStorage.setItem('user', JSON.stringify(userWithoutPassword));
          return { success: true, user: userWithoutPassword };
        }

        return { success: false, message: 'Correo o contraseña incorrectos' }
      }
    } catch (error) {
      console.error('Error en login:', error.message)
      return { success: false, message: error.message }
    }
  },

  // Registro
  register: async (userData) => {
    try {
      const first_name = userData.name.split(' ')[0] || 'Usuario'
      const last_name = userData.name.split(' ').slice(1).join(' ')
      const payload = {
        email: userData.email,
        password: userData.password,
        first_name,
        last_name: last_name.length >= 2 ? last_name : 'Usuario',
      }
      if (userData.phone && userData.phone.trim().length > 0) {
        payload.phone = userData.phone
      }
      if (userData.address && userData.address.trim().length > 0) {
        payload.address = userData.address
      }

      try {
        const response = await apiClient.post('/auth/register', payload)
        const data = response && response.data ? response.data : response

        if (data && data.success) {
          localStorage.setItem('authToken', data.token || '')
          localStorage.setItem('user', JSON.stringify(data.user || data))
          return { success: true, user: data.user || data }
        }

        console.error("Error backend en register:", data || "No data en response")
        return { success: false, message: data.message || "Error desconocido" }
      } catch (apiError) {
        // Crear usuario en localStorage
        authService.initializeDemoUsers();
        const users = JSON.parse(localStorage.getItem('demo_users') || '[]');
        
        // Verificar si el email ya existe
        if (users.find(u => u.email === userData.email)) {
          return { success: false, message: 'El correo ya está registrado' };
        }

        const newUser = {
          id: Math.max(...users.map(u => u.id), 0) + 1,
          email: userData.email,
          password: userData.password,
          name: userData.name,
          first_name,
          last_name,
          phone: userData.phone || '',
          address: userData.address || '',
          role: ROLES.CLIENTE // Los nuevos registros son clientes
        };

        users.push(newUser);
        localStorage.setItem('demo_users', JSON.stringify(users));

        const { password, ...userWithoutPassword } = newUser;
        localStorage.setItem('authToken', 'demo_token_' + newUser.id);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        return { success: true, user: userWithoutPassword };
      }
    } catch (error) {
      console.error('Error en register (catch):', error.message)
      return { success: false, message: error.message }
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
  },

  // Obtener usuario actual
  getCurrentUser: () => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },

  // Verificar si está autenticado
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken')
  },

  // Obtener perfil
    getProfile: async () => {
      try {
        const response = await apiClient.get('/auth/profile')
        const data = response && response.data ? response.data : response
        if (data && data.success) {
          return { success: true, user: data.user }
        }
        return { success: false, message: data.message || "Error desconocido" }
      } catch (error) {
        console.error('Error en getProfile:', error.message)
        return { success: false, message: error.message }
      }
    }
}

export default authService
