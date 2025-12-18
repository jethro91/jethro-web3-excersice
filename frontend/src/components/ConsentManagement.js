import React, { useState, useEffect } from 'react';
import './ConsentManagement.css';
import { apiService } from '../services/apiService';
import { useWeb3 } from '../hooks/useWeb3';
import { formatDateTime, formatWalletAddress } from '../utils/common.utils';

const ConsentManagement = ({ account }) => {
  const { signMessage } = useWeb3();
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    purpose: '',
  });

  
  const fetchConsents = async (status) => {
    setLoading(true);
    try {
      const reqStatus = status === 'all' ? null : status;
      const getConsentsResp = await apiService.getConsents(null, reqStatus);
      setConsents(getConsentsResp.consents);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsents(filterStatus);
  }, [filterStatus]);

  const handleCreateConsent = async (e) => {
    e.preventDefault();
    if (!account) {
      alert('Please connect your wallet first');
      return;
    }
    setLoading(true);
    try {
      const message = `I consent to: ${formData.purpose} for patient: ${formData.patientId}`;
      const signature = await signMessage(message);
      await apiService.createConsent({
        patientId: formData.patientId,
        purpose: formData.purpose,
        walletAddress: account,
        signature,
      });

      setShowCreateForm(false);
      setFormData({ patientId: '', purpose: '' });
      setFilterStatus('all');
    } catch (err) {
      alert('Failed to create consent: ' + err.message);
    } finally {
      setLoading(false);
    }
  };


 const handleUpdateStatus = async (consentId, newStatus) => {
    setLoading(true);
    try {
      await apiService.updateConsent(consentId, { status: newStatus });
      await fetchConsents(filterStatus);
    } catch (err) {
      alert('Failed to update consent: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="consent-management-container">
        <div className="loading">Loading consents...</div>
      </div>
    );
  };

  if (error) {
    return (
      <div className="consent-management-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="consent-management-container">
      <div className="consent-header">
        <h2>Consent Management</h2>
        <button
          className="create-btn"
          onClick={() => setShowCreateForm(!showCreateForm)}
          disabled={!account}
        >
          {showCreateForm ? 'Cancel' : 'Create New Consent'}
        </button>
      </div>

      {!account && (
        <div className="warning">
          Please connect your MetaMask wallet to manage consents
        </div>
      )}

      {showCreateForm && account && (
        <div className="create-consent-form">
          <h3>Create New Consent</h3>
          <form onSubmit={handleCreateConsent}>
            <div className="form-group">
              <label>Patient ID</label>
              <input
                type="text"
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                required
                placeholder="e.g., patient-001"
              />
            </div>
            <div className="form-group">
              <label>Purpose</label>
              <select
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                required
              >
                <option value="">Select purpose...</option>
                <option value="Research Study Participation">Research Study Participation</option>
                <option value="Data Sharing with Research Institution">Data Sharing with Research Institution</option>
                <option value="Third-Party Analytics Access">Third-Party Analytics Access</option>
                <option value="Insurance Provider Access">Insurance Provider Access</option>
              </select>
            </div>
            <button type="submit" className="submit-btn">
              Sign & Create Consent
            </button>
          </form>
        </div>
      )}

      <div className="consent-filters">
        <button
          className={filterStatus === 'all' ? 'active' : ''}
          onClick={() => setFilterStatus('all')}
        >
          All
        </button>
        <button
          className={filterStatus === 'active' ? 'active' : ''}
          onClick={() => setFilterStatus('active')}
        >
          Active
        </button>
        <button
          className={filterStatus === 'pending' ? 'active' : ''}
          onClick={() => setFilterStatus('pending')}
        >
          Pending
        </button>
        {/* Added extra filters */}
        <button 
          className={filterStatus === 'refused' ? 'active' : ''} 
          onClick={() => setFilterStatus('refused')}>
          Refused
        </button>
        <button 
          className={filterStatus === 'revoked' ? 'active' : ''} 
          onClick={() => setFilterStatus('revoked')}>
          Revoked
        </button>
        <button 
          className={filterStatus === 'expired' ? 'active' : ''} 
          onClick={() => setFilterStatus('expired')}>
          Expired
        </button>
      </div>

      <div className="consents-list">
         {consents?.length > 0
          && consents.map((consent) => (
              <div key={consent.id} className="consent-card">
                <div className="consent-header-info">
                  <div className="consent-purpose">{consent.purpose}</div>
                  <div className={`consent-status ${consent.status?.toLowerCase()}`}>{consent.status}</div>
                </div>
                <div className="consent-details">
                  <div className="consent-detail-item">
                    patientId: <strong>{consent.patientId}</strong>
                  </div>
                  <div className="consent-detail-item">createdAt: {formatDateTime(consent.createdAt)}</div>
                  <div className="consent-detail-item">
                    blockchainTxHash: <span className="consent-tx-hash">{formatWalletAddress(consent.patientId)}</span>
                  </div>
                </div>
                <div class="consent-actions">
                  {consent.status === 'pending' && (
                    <>
                      <button onClick={() => handleUpdateStatus(consent.id, 'refused')} class="action-btn reject">
                        Reject
                      </button>
                      <button onClick={() => handleUpdateStatus(consent.id, 'active')} class="action-btn primary">
                        Approve
                      </button>
                    </>
                  )}

                  {consent.status === 'active' && (
                    <button onClick={() => handleUpdateStatus(consent.id, 'revoked')} class="action-btn revoked">
                      Revoke
                    </button>
                  )}
                </div>
              </div>
            ))
          }
      </div>
    </div>
  );
};

export default ConsentManagement;


