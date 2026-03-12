import apiClient from './apiClient'

const appointmentService = {
  // Crear cita
  createAppointment: async (appointmentData) => {
    try {
      const response = await apiClient.post('/appointments', {
        doctor_id: appointmentData.doctorId || 1,
        appointment_date: appointmentData.date,
        appointment_time: appointmentData.time,
        reason: appointmentData.reason
      })

      const data = response && response.data ? response.data : response
      if (data && (data.success === false)) {
        return { success: false, message: data.message || 'Error al crear la cita' }
      }

      return { success: true, appointment: data }
    } catch (error) {
      // Fallback: guardar cita en localStorage para demo/offline
      try {
        const KEY = 'visiontech_appointments'
        const existing = localStorage.getItem(KEY)
        const arr = existing ? JSON.parse(existing) : []
        const newAppointment = {
          id: Math.max(...arr.map(a => a.id), 0) + 1,
          patientId: appointmentData.patientId || 0,
          doctorId: appointmentData.doctorId || 1,
          date: appointmentData.date,
          time: appointmentData.time,
          reason: appointmentData.reason || '',
          status: appointmentData.status || 'pending',
          notes: appointmentData.notes || '',
          createdAt: new Date().toISOString()
        }
        arr.push(newAppointment)
        localStorage.setItem(KEY, JSON.stringify(arr))
        return { success: true, appointment: newAppointment }
      } catch (inner) {
        return { success: false, message: error.message }
      }
    }
  },

  // Obtener citas del usuario
  getUserAppointments: async (userId) => {
    try {
      const response = await apiClient.get('/appointments')
      const data = response && response.data ? response.data : response
      return { success: true, appointments: data.appointments || [] }
    } catch (error) {
      // Fallback: leer citas desde localStorage
      try {
        const KEY = 'visiontech_appointments'
        const existing = localStorage.getItem(KEY)
        const arr = existing ? JSON.parse(existing) : []
        const users = JSON.parse(localStorage.getItem('demo_users') || '[]')
        const filtered = userId ? arr.filter(a => String(a.patientId) === String(userId)) : arr
        const mapped = filtered.map(a => {
          const user = users.find(u => String(u.id) === String(a.patientId)) || {}
          return {
            id: a.id,
            patientId: a.patientId,
            patientName: user.name || user.first_name + ' ' + user.last_name || `Paciente ${a.patientId}`,
            date: a.date,
            time: a.time,
            reason: a.reason || '',
            status: a.status || 'pending',
            phone: user.phone || '',
            email: user.email || ''
          }
        })
        return { success: true, appointments: mapped }
      } catch (inner) {
        return { success: false, message: error.message }
      }
    }
  },

  // Cancelar cita
  cancelAppointment: async (appointmentId, reason) => {
    try {
      const response = await apiClient.patch(`/appointments/${appointmentId}/status`, {
        status: 'cancelled',
        notes: reason
      })
      const data = response && response.data ? response.data : response
      if (data && data.success === false) {
        return { success: false, message: data.message || 'Error al cancelar' }
      }
      return { success: true }
    } catch (error) {
      // Fallback: actualizar cita en localStorage si existe
      try {
        const KEY = 'visiontech_appointments'
        const existing = localStorage.getItem(KEY)
        if (!existing) return { success: false, message: error.message }
        const arr = JSON.parse(existing)
        const idx = arr.findIndex(a => String(a.id) === String(appointmentId))
        if (idx === -1) return { success: false, message: 'Cita no encontrada en local' }
        arr[idx].status = 'cancelled'
        arr[idx].notes = reason || arr[idx].notes
        arr[idx].updatedAt = new Date().toISOString()
        localStorage.setItem(KEY, JSON.stringify(arr))
        return { success: true }
      } catch (inner) {
        return { success: false, message: error.message }
      }
    }
  },

  // Obtener horarios disponibles
  getAvailableTimeSlots: async (doctorId, date) => {
    try {
      const response = await apiClient.get(`/doctors/${doctorId}/availability?date=${date}`)
      const data = response && response.data ? response.data : response
      return { success: true, availableSlots: data.available_times || data.availableSlots || [] }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }
}

export default appointmentService

// Obtener citas por médico (intenta backend, luego localStorage)
appointmentService.getAppointmentsForDoctor = async (doctorId) => {
  try {
    const response = await apiClient.get(`/doctors/${doctorId}/appointments`)
    const data = response && response.data ? response.data : response
    return { success: true, appointments: data.appointments || [] }
  } catch (error) {
    try {
      const KEY = 'visiontech_appointments'
      const existing = localStorage.getItem(KEY)
      const arr = existing ? JSON.parse(existing) : []
      // Map appointments to a consistent shape
      const users = JSON.parse(localStorage.getItem('demo_users') || '[]')
      const mapped = arr
        .filter(a => String(a.doctorId) === String(doctorId))
        .map(a => {
          const user = users.find(u => String(u.id) === String(a.patientId)) || {}
          return {
            id: a.id,
            paciente: user.name || user.first_name + ' ' + user.last_name || `Paciente ${a.patientId}`,
            fecha: a.date,
            hora: a.time,
            tipo: a.reason || '',
            estado: a.status || 'pending',
            telefono: user.phone || '',
            email: user.email || '',
            patientId: a.patientId
          }
        })
      return { success: true, appointments: mapped }
    } catch (inner) {
      return { success: false, message: error.message }
    }
  }
}