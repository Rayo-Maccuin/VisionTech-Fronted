const MEDICAL_HISTORY_STORAGE_KEY = 'visiontech_medical_history';

const medicalHistoryService = {
  // Inicializar historial médico
  initialize: () => {
    const existingHistory = localStorage.getItem(MEDICAL_HISTORY_STORAGE_KEY);
    if (!existingHistory) {
      localStorage.setItem(MEDICAL_HISTORY_STORAGE_KEY, JSON.stringify([]));
    }
  },

  // Obtener todo el historial médico
  getAll: () => {
    const history = localStorage.getItem(MEDICAL_HISTORY_STORAGE_KEY);
    if (!history) {
      medicalHistoryService.initialize();
      return [];
    }
    return JSON.parse(history);
  },

  // Obtener historial de un paciente
  getPatientHistory: (patientId) => {
    const allHistory = medicalHistoryService.getAll();
    return allHistory.filter(h => h.patientId === patientId);
  },

  // Obtener historial de una cita
  getAppointmentHistory: (appointmentId) => {
    const allHistory = medicalHistoryService.getAll();
    return allHistory.find(h => h.appointmentId === appointmentId);
  },

  // Crear nuevo registro médico
  createRecord: (recordData) => {
    try {
      const history = medicalHistoryService.getAll();
      const newRecord = {
        id: Math.max(...history.map(h => h.id || 0), 0) + 1,
        ...recordData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      history.push(newRecord);
      localStorage.setItem(MEDICAL_HISTORY_STORAGE_KEY, JSON.stringify(history));
      return { success: true, record: newRecord };
    } catch (error) {
      console.error('Error creating medical record:', error);
      return { success: false, message: error.message };
    }
  },

  // Actualizar registro médico
  updateRecord: (id, recordData) => {
    try {
      const history = medicalHistoryService.getAll();
      const index = history.findIndex(h => h.id === id);
      if (index === -1) {
        return { success: false, message: 'Registro no encontrado' };
      }
      history[index] = {
        ...history[index],
        ...recordData,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(MEDICAL_HISTORY_STORAGE_KEY, JSON.stringify(history));
      return { success: true, record: history[index] };
    } catch (error) {
      console.error('Error updating medical record:', error);
      return { success: false, message: error.message };
    }
  },

  // Eliminar registro médico
  deleteRecord: (id) => {
    try {
      const history = medicalHistoryService.getAll();
      const filteredHistory = history.filter(h => h.id !== id);
      if (filteredHistory.length === history.length) {
        return { success: false, message: 'Registro no encontrado' };
      }
      localStorage.setItem(MEDICAL_HISTORY_STORAGE_KEY, JSON.stringify(filteredHistory));
      return { success: true, message: 'Registro eliminado' };
    } catch (error) {
      console.error('Error deleting medical record:', error);
      return { success: false, message: error.message };
    }
  },

  // Agregar diagnóstico
  addDiagnosis: (appointmentId, patientId, diagnosis) => {
    return medicalHistoryService.createRecord({
      appointmentId,
      patientId,
      type: 'diagnosis',
      diagnosis,
      notes: ''
    });
  },

  // Agregar receta médica
  addPrescription: (appointmentId, patientId, medications) => {
    return medicalHistoryService.createRecord({
      appointmentId,
      patientId,
      type: 'prescription',
      medications: Array.isArray(medications) ? medications : [medications],
      notes: ''
    });
  },

  // Agregar examen
  addExamination: (appointmentId, patientId, examData) => {
    return medicalHistoryService.createRecord({
      appointmentId,
      patientId,
      type: 'examination',
      examinationResults: examData,
      notes: ''
    });
  },

  // Obtener registro por ID
  getRecordById: (id) => {
    const history = medicalHistoryService.getAll();
    return history.find(h => h.id === id);
  }
};

export default medicalHistoryService;
