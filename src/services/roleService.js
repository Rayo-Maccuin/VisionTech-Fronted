// Definiciones de roles y permisos
const ROLES = {
  ADMIN: 'admin',
  MEDICO: 'medico',
  RECEPCIONISTA: 'recepcionista',
  CLIENTE: 'cliente'
};

const PERMISSIONS = {
  // Productos
  VIEW_PRODUCTS: 'view_products',
  CREATE_PRODUCT: 'create_product',
  EDIT_PRODUCT: 'edit_product',
  DELETE_PRODUCT: 'delete_product',

  // Citas
  VIEW_APPOINTMENTS: 'view_appointments',
  CREATE_APPOINTMENT: 'create_appointment',
  EDIT_APPOINTMENT: 'edit_appointment',
  DELETE_APPOINTMENT: 'delete_appointment',
  VIEW_MEDICAL_HISTORY: 'view_medical_history',
  CREATE_MEDICAL_REPORT: 'create_medical_report',

  // Usuarios
  VIEW_USERS: 'view_users',
  CREATE_USER: 'create_user',
  EDIT_USER: 'edit_user',
  DELETE_USER: 'delete_user',

  // Sistema
  VIEW_DASHBOARD: 'view_dashboard',
  VIEW_REPORTS: 'view_reports'
};

// Mapeo de roles a permisos
const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    // Todos los permisos
    ...Object.values(PERMISSIONS)
  ],
  [ROLES.MEDICO]: [
    PERMISSIONS.VIEW_APPOINTMENTS,
    PERMISSIONS.VIEW_MEDICAL_HISTORY,
    PERMISSIONS.CREATE_MEDICAL_REPORT,
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EDIT_APPOINTMENT,
  ],
  [ROLES.RECEPCIONISTA]: [
    PERMISSIONS.VIEW_APPOINTMENTS,
    PERMISSIONS.CREATE_APPOINTMENT,
    PERMISSIONS.EDIT_APPOINTMENT,
    PERMISSIONS.DELETE_APPOINTMENT,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.VIEW_DASHBOARD,
  ],
  [ROLES.CLIENTE]: [
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.CREATE_APPOINTMENT,
    PERMISSIONS.VIEW_APPOINTMENTS,
    PERMISSIONS.VIEW_MEDICAL_HISTORY,
  ]
};

const roleService = {
  // Obtener todos los roles disponibles
  getAllRoles: () => Object.values(ROLES),

  // Obtener permisos de un rol
  getRolePermissions: (role) => ROLE_PERMISSIONS[role] || [],

  // Verificar si un rol tiene un permiso específico
  hasPermission: (role, permission) => {
    const permissions = ROLE_PERMISSIONS[role] || [];
    return permissions.includes(permission);
  },

  // Verificar si un usuario tiene un permiso
  userHasPermission: (user, permission) => {
    if (!user || !user.role) return false;
    return roleService.hasPermission(user.role, permission);
  },

  // Obtener descripción del rol
  getRoleDescription: (role) => {
    const descriptions = {
      [ROLES.ADMIN]: 'Administrador del sistema',
      [ROLES.MEDICO]: 'Médico especialista',
      [ROLES.RECEPCIONISTA]: 'Personal de recepción',
      [ROLES.CLIENTE]: 'Cliente'
    };
    return descriptions[role] || 'Rol desconocido';
  },

  // Obtener icono del rol (para UI)
  getRoleIcon: (role) => {
    const icons = {
      [ROLES.ADMIN]: 'shield',
      [ROLES.MEDICO]: 'user-md',
      [ROLES.RECEPCIONISTA]: 'headset',
      [ROLES.CLIENTE]: 'user'
    };
    return icons[role] || 'user';
  }
};

export default roleService;
export { ROLES, PERMISSIONS, ROLE_PERMISSIONS };
