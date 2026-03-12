import { useState, useEffect } from 'react';
import { FileText, Calendar, User, Pill, Stethoscope, ChevronDown, ChevronUp } from 'lucide-react';
import medicalHistoryService from '../services/medicalHistoryService';
import './MedicalHistory.css';

export default function MedicalHistory({ patientId, userName = '' }) {
  const [history, setHistory] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMedicalHistory();
  }, [patientId]);

  const loadMedicalHistory = () => {
    try {
      const patientHistory = medicalHistoryService.getPatientHistory(patientId);
      setHistory(patientHistory || []);
    } catch (error) {
      console.error('Error loading medical history:', error);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpanded = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'diagnosis':
        return <Stethoscope size={20} />;
      case 'prescription':
        return <Pill size={20} />;
      case 'examination':
        return <FileText size={20} />;
      default:
        return <FileText size={20} />;
    }
  };

  const getTypeLabel = (type) => {
    const labels = {
      diagnosis: 'Diagnóstico',
      prescription: 'Prescripción Médica',
      examination: 'Examen Médico',
    };
    return labels[type] || 'Registro Médico';
  };

  const getTypeColor = (type) => {
    const colors = {
      diagnosis: 'diagnosis',
      prescription: 'prescription',
      examination: 'examination',
    };
    return colors[type] || '';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha no disponible';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="medical-history-loading">Cargando historial médico...</div>;
  }

  if (history.length === 0) {
    return (
      <div className="medical-history-empty">
        <FileText size={48} />
        <h3>Sin historial médico</h3>
        <p>No hay registros médicos disponibles para {userName || 'este paciente'}.</p>
      </div>
    );
  }

  return (
    <div className="medical-history">
      <div className="medical-history-header">
        <h2>
          <FileText size={24} />
          Historial Médico
        </h2>
        <span className="record-count">{history.length} registros</span>
      </div>

      <div className="medical-history-list">
        {history.map((record) => (
          <div
            key={record.id}
            className={`history-item history-${getTypeColor(record.type)}`}
          >
            <div
              className="history-header"
              onClick={() => toggleExpanded(record.id)}
            >
              <div className="history-icon">
                {getTypeIcon(record.type)}
              </div>
              <div className="history-info">
                <h4 className="history-type">{getTypeLabel(record.type)}</h4>
                <p className="history-date">
                  <Calendar size={14} />
                  {formatDate(record.createdAt)}
                </p>
              </div>
              <div className="history-toggle">
                {expandedId === record.id ? (
                  <ChevronUp size={20} />
                ) : (
                  <ChevronDown size={20} />
                )}
              </div>
            </div>

            {expandedId === record.id && (
              <div className="history-content">
                {record.type === 'diagnosis' && (
                  <div className="history-detail">
                    <h5>Diagnóstico</h5>
                    <p>{record.diagnosis || 'No especificado'}</p>
                    {record.notes && (
                      <>
                        <h5>Notas</h5>
                        <p>{record.notes}</p>
                      </>
                    )}
                  </div>
                )}

                {record.type === 'prescription' && (
                  <div className="history-detail">
                    <h5>Medicamentos Prescritos</h5>
                    {Array.isArray(record.medications) && record.medications.length > 0 ? (
                      <ul className="medication-list">
                        {record.medications.map((med, idx) => (
                          <li key={idx}>
                            {typeof med === 'string' ? med : med.name}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No hay medicamentos registrados</p>
                    )}
                    {record.notes && (
                      <>
                        <h5>Indicaciones</h5>
                        <p>{record.notes}</p>
                      </>
                    )}
                  </div>
                )}

                {record.type === 'examination' && (
                  <div className="history-detail">
                    <h5>Resultados del Examen</h5>
                    {record.examinationResults ? (
                      <div className="examination-results">
                        {typeof record.examinationResults === 'object' ? (
                          Object.entries(record.examinationResults).map(([key, value]) => (
                            <div key={key} className="result-item">
                              <span className="result-label">
                                {key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' ')}:
                              </span>
                              <span className="result-value">{value}</span>
                            </div>
                          ))
                        ) : (
                          <p>{record.examinationResults}</p>
                        )}
                      </div>
                    ) : (
                      <p>No hay resultados registrados</p>
                    )}
                    {record.notes && (
                      <>
                        <h5>Observaciones</h5>
                        <p>{record.notes}</p>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
