const DOCTORS_STORAGE_KEY = 'visiontech_doctors';

// Datos iniciales de médicos
const INITIAL_DOCTORS = [
  {
    id: 1,
    name: 'Dr. Mario Sosa',
    email: 'mario.sosa@visiontech.com',
    phone: '+57 300 111 1111',
    specialty: 'Oftalmología General',
    experience: '10 años',
    schedule: {
      monday: { start: '09:00', end: '17:00' },
      tuesday: { start: '09:00', end: '17:00' },
      wednesday: { start: '09:00', end: '17:00' },
      thursday: { start: '09:00', end: '17:00' },
      friday: { start: '09:00', end: '16:00' },
      saturday: { start: '09:00', end: '13:00' },
      sunday: null
    },
    availableSlots: ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00'],
    bio: 'Especialista en diagnóstico y tratamiento de problemas visuales',
    image: '/public/md.jpg',
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Dra. Camila Taborda',
    email: 'camila.taborda@visiontech.com',
    phone: '+57 300 222 2222',
    specialty: 'Oftalmología Pediátrica',
    experience: '8 años',
    schedule: {
      monday: { start: '10:00', end: '18:00' },
      tuesday: { start: '10:00', end: '18:00' },
      wednesday: null,
      thursday: { start: '10:00', end: '18:00' },
      friday: { start: '10:00', end: '17:00' },
      saturday: null,
      sunday: null
    },
    availableSlots: ['10:00', '11:00', '12:00', '13:00', '15:00', '16:00', '17:00'],
    bio: 'Experta en oftalmología infantil y correcciones visuales',
    image: '/public/cam.jpg',
    createdAt: new Date().toISOString()
  }
];

const doctorService = {
  // Inicializar médicos en localStorage
  initializeDoctors: () => {
    const existingDoctors = localStorage.getItem(DOCTORS_STORAGE_KEY);
    if (!existingDoctors) {
      localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(INITIAL_DOCTORS));
      return INITIAL_DOCTORS;
    }
    return JSON.parse(existingDoctors);
  },

  // Obtener todos los médicos
  getDoctors: () => {
    const doctors = localStorage.getItem(DOCTORS_STORAGE_KEY);
    if (!doctors) {
      return doctorService.initializeDoctors();
    }
    return JSON.parse(doctors);
  },

  // Obtener médico por ID
  getDoctorById: (id) => {
    const doctors = doctorService.getDoctors();
    return doctors.find(d => d.id === parseInt(id));
  },

  // Obtener médicos por especialidad
  getDoctorsBySpecialty: (specialty) => {
    const doctors = doctorService.getDoctors();
    return doctors.filter(d => d.specialty === specialty);
  },

  // Obtener horarios disponibles de un médico para una fecha
  getAvailableSlots: (doctorId, date) => {
    const doctor = doctorService.getDoctorById(doctorId);
    if (!doctor) {
      return [];
    }

    // En una aplicación real, aquí se consultaría la base de datos
    // para obtener los horarios ocupados y filtrar disponibles
    // Por ahora devolvemos todos los horarios del médico
    
    // Obtener el día de la semana de la fecha
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.toLocaleDateString('es-ES', { weekday: 'long' }).toLowerCase();
    const dayMap = {
      'lunes': 'monday',
      'martes': 'tuesday',
      'miércoles': 'wednesday',
      'jueves': 'thursday',
      'viernes': 'friday',
      'sábado': 'saturday',
      'domingo': 'sunday'
    };

    const dayKey = dayMap[dayOfWeek];
    
    if (!dayKey || !doctor.schedule[dayKey]) {
      return []; // El médico no trabaja ese día
    }

    return doctor.availableSlots || [];
  },

  // Crear un nuevo médico
  createDoctor: (doctorData) => {
    try {
      const doctors = doctorService.getDoctors();
      const newDoctor = {
        id: Math.max(...doctors.map(d => d.id), 0) + 1,
        ...doctorData,
        createdAt: new Date().toISOString()
      };
      doctors.push(newDoctor);
      localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(doctors));
      return { success: true, doctor: newDoctor };
    } catch (error) {
      console.error('Error creating doctor:', error);
      return { success: false, message: error.message };
    }
  },

  // Actualizar un médico
  updateDoctor: (id, doctorData) => {
    try {
      const doctors = doctorService.getDoctors();
      const index = doctors.findIndex(d => d.id === parseInt(id));
      if (index === -1) {
        return { success: false, message: 'Médico no encontrado' };
      }
      doctors[index] = { ...doctors[index], ...doctorData };
      localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(doctors));
      return { success: true, doctor: doctors[index] };
    } catch (error) {
      console.error('Error updating doctor:', error);
      return { success: false, message: error.message };
    }
  },

  // Eliminar un médico
  deleteDoctor: (id) => {
    try {
      const doctors = doctorService.getDoctors();
      const filteredDoctors = doctors.filter(d => d.id !== parseInt(id));
      if (filteredDoctors.length === doctors.length) {
        return { success: false, message: 'Médico no encontrado' };
      }
      localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(filteredDoctors));
      return { success: true, message: 'Médico eliminado' };
    } catch (error) {
      console.error('Error deleting doctor:', error);
      return { success: false, message: error.message };
    }
  },

  // Obtener especialidades únicas
  getSpecialties: () => {
    const doctors = doctorService.getDoctors();
    return [...new Set(doctors.map(d => d.specialty))];
  }
};

export default doctorService;
