import React, { useState, useEffect } from 'react';
import './PatientDetail.css';
import { apiService } from '../services/apiService';
import { formatDateTime, formatWalletAddress } from '../utils/common.utils';

const PatientDetail = ({ patientId, onBack }) => {
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPatientData = async () => {
      setLoading(true);
      try {
        const patientData = await apiService.getPatient(patientId);
        const patientRecords = await apiService.getPatientRecords(patientId);
        console.log(patientData);
        console.log(patientRecords);
        setPatient(patientData);
        setRecords(patientRecords?.records || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (patientId) {
      fetchPatientData();
    }
  }, [patientId]);

  if (loading) {
    return (
      <div className="patient-detail-container">
        <div className="loading">Loading patient details...</div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="patient-detail-container">
        <div className="error">Error loading patient: {error || 'Patient not found'}</div>
        <button onClick={onBack} className="back-btn">Back to List</button>
      </div>
    );
  }

  return (
    <div className="patient-detail-container">
      <div className="patient-detail-header">
        <button onClick={onBack} className="back-btn">← Back to List</button>
      </div>

      <div className="patient-detail-content">
        <div className="patient-info-section">
          <h2>Patient Information</h2>
           <div className="patient-info-grid">
            <div className="info-item">
              <div className="info-label">Name</div>
              <div className="info-value"> {patient.name}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Email</div>
              <div className="info-value"> {patient.email}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Date Of Birth</div>
              <div className="info-value"> {patient.dateOfBirth}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Gender</div>
              <div className="info-value"> {patient.gender}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Phone</div>
              <div className="info-value">{patient.phone}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Address</div>
              <div className="info-value">{patient.address}</div>
            </div>
            <div className="info-item">
              <div className="info-label">walletAddress</div>
              <div className="info-value wallet">{formatWalletAddress(patient.walletAddress)}</div>
            </div>
          </div>
        </div>


        <div className="patient-records-section">
          <h2>Medical Records ({records.length})</h2>
          {records?.length > 0 && records.map((r) => (
                <div className="records-list">
                  <div className="record.card">
                    <div className="record-header">
                      <h4 className="record-title">{r.title}</h4>
                      <span className={`record-type ${r.type?.toLowerCase()}`}>{r.type}</span>
                    </div>

                    <div className="record-meta">
                      <div className="record-meta-item header">
                        <strong>Date</strong>
                      </div>
                      <div className="record-meta-item header">
                        <strong>Doctor</strong>
                      </div>
                      <div className="record-meta-item header">
                        <strong>Hospital</strong>
                      </div>
                      <div className="record-meta-item header">
                        <strong>Status</strong>
                      </div>
                      <div className="record-meta-item">{formatDateTime(r.date)}</div>
                      <div className="record-meta-item">{r.doctor}</div>
                      <div className="record-meta-item">{r.hospital}</div>
                      <div className="record-meta-item">
                        <span className={`record-status ${r.status?.toLowerCase()}`}>{r.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            }
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;


