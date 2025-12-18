import React, { useState, useEffect } from 'react';
import './StatsDashboard.css';
import { apiService } from '../services/apiService';


const StatsDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // TODO: Implement fetchStats function
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        // TODO: Call apiService.getStats()
        // TODO: Update stats state
        const getStatsResp = await apiService.getStats();
        setStats(getStatsResp);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="stats-dashboard-container">
        <div className="loading">Loading statistics...</div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="stats-dashboard-container">
        <div className="error">Error loading statistics: {error || 'No data available'}</div>
      </div>
    );
  }

  return (
    <div className="stats-dashboard-container">
      <h2>Platform Statistics</h2>
      
       <div className="stats-grid">
        <div className="stat-card">
          <h3 className='stat-label'>Total Patients</h3>
          <p className='stat-value'>{stats.totalPatients}</p>
        </div>
        <div className="stat-card secondary">
          <h3 className='stat-label'>Total Records</h3>
          <p className='stat-value'>{stats.totalRecords}</p>
        </div>
        <div className="stat-card total-transactions">
          <h3 className='stat-label'>Total Transactions</h3>
          <p className='stat-value'>{stats.totalTransactions}</p>
        </div>
        <div className="stat-card total-consents">
          <h3 className='stat-label'>Total Consents</h3>
          <p className='stat-value'>{stats.totalConsents}</p>
        </div>
        <div className="stat-card pending-consents">
          <h3 className='stat-label'>Pending Consents</h3>
          <p className='stat-value'>{stats.pendingConsents}</p>
        </div>
        <div className="stat-card primary">
          <h3 className='stat-label'>Active Consents</h3>
          <p className='stat-value'>{stats.activeConsents}</p>
        </div>
       

      </div>
    </div>
  );
};

export default StatsDashboard;


