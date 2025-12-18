import { useState, useEffect, useMemo } from 'react';
import './PatientList.css';
import { apiService } from '../services/apiService';
import { calculatePagination, formatDateTime, formatWalletAddress } from '../utils/common.utils';

const PatientList = ({ onSelectPatient }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [limit, setLimit] = useState(10);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  
  const fetchPatients = async (cPage, lm, sTerm) => {
    setLoading(true);
    try {
      const data = await apiService.getPatients(cPage, lm, sTerm);
      if (!data || data?.patients?.length < 1) return;
      if (!data || !data?.pagination) return;
      setPatients(data.patients);
      setPagination(data.pagination);
      setCurrentPage(data.pagination.page);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients(currentPage, limit, debouncedSearchTerm);
  }, [currentPage, limit, debouncedSearchTerm]);

  // TODO: Implement search functionality
  // Add a debounce or handle search input changes
  const handleSearch = (e) => {
    e.preventDefault();
    const value = e.target.value;
    if (typeof value !== 'string') return;
    setSearchTerm(value);
  };
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm]);

  const handleLimitChange = (e) => {
    e.preventDefault();
    const value = e.target.value;
    if (typeof value !== 'string') return;
    setLimit(value);
  };

  const { pages, firstItemIdx, lastItemIdx } = useMemo(() => {
    if (!pagination?.page || !pagination?.total)
      return {
        pages: [],
        firstItemIdx: 0,
        lastItemIdx: 0,
      };
    const pages = calculatePagination(pagination.page, pagination.totalPages);
    const firstItemIdx = (pagination.page - 1) * pagination.limit + 1;
    const lastItemIdx =
      pagination.page * pagination.limit < pagination.total ? pagination.page * pagination.limit : pagination.total;
    return {
      pages,
      firstItemIdx,
      lastItemIdx,
    };
  }, [pagination]);

  if (loading) {
    return (
      <div className="patient-list-container">
        <div className="loading">Loading patients...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-list-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="patient-list-container">
      <div className="patient-list-header">
        <h2>Patients</h2>
        <input
          type="text"
          placeholder="Search patients..."
          className="search-input"
          onChange={handleSearch}
          value={searchTerm}
        />
      </div>

      <div className="patient-list">
        {patients?.length > 0 &&
          patients.map((patient) => (
            <div
              key={patient.patientId}
              onClick={() => {
                onSelectPatient(patient.id);
              }}
              className="patient-card"
            >
              <div className="patient-card-header">
                <h4 className="patient-name">{patient.name}</h4>
                <small className="patient-id">{patient.id}</small>
              </div>{' '}
              <div className="patient-info">
                <div className="patient-info-item">gender: {patient.gender}</div>
                <div className="patient-info-item">Email: {patient.dateOfBirth}</div>
                <div className="patient-info-item">Address: {patient.address}</div>
                <div className="patient-info-item">phone: {patient.phone}</div>
                <div className="patient-info-item">Email: {patient.email}</div>
                <div className="patient-info-item">createdAt: {formatDateTime(patient.createdAt)}</div>
                <div className="patient-wallet">{formatWalletAddress(patient.walletAddress)}</div>
              </div>
            </div>
          ))}
      </div>

      {pagination && (
        <div className="pagination">
          <div className="pagination-info">
            <select value={limit} onChange={handleLimitChange} className='pagination-select'>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
            Showing {firstItemIdx}-{lastItemIdx} of total {pagination.total}
          </div>
          <div className="pages">
            <button
              disabled={currentPage === 1}
              onClick={() => {
                setCurrentPage(currentPage - 1);
              }}
            >{` < `}</button>
            {pages?.map((p, i) => {
              return (
                <button
                  onClick={() => {
                    if (i === 0 && p === '...') {
                      return setCurrentPage(Number(pages[i + 1]) - 1);
                    }
                    if (i === pages.length - 1 && p === '...') {
                      return setCurrentPage(Number(pages[pages.length - 2]) + 1);
                    }
                    if (p !== `${currentPage}`) {
                      return setCurrentPage(Number(p));
                    }
                  }}
                  disabled={Number(p) === currentPage}
                  key={i}
                >
                  {p}
                </button>
              );
            })}
            <button
              disabled={currentPage === pagination.totalPages}
              onClick={() => {
                setCurrentPage(currentPage - 1);
              }}
            >{` > `}</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientList;


