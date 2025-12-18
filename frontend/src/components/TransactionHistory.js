import { useState, useEffect } from 'react';
import './TransactionHistory.css';
import { apiService } from '../services/apiService';
import { formatDateTime } from '../utils/common.utils';

const TransactionHistory = ({ account }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const getTransactionsResp = await apiService.getTransactions(account);
        setTransactions(getTransactionsResp.transactions);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [account]);

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  if (loading) {
    return (
      <div className="transaction-history-container">
        <div className="loading">Loading transactions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="transaction-history-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="transaction-history-container">
      <div className="transaction-header">
        <h2>Transaction History</h2>
        {account && (
          <div className="wallet-filter">
            Filtering for: {formatAddress(account)}
          </div>
        )}
      </div>

      <div className="transactions-list">
         {transactions?.length > 0 ? transactions.map((transaction) => (
          <div key={transaction.id} className="transaction-item">
            <div className="transaction-timestamp">{formatDateTime(transaction.timestamp)}</div>
            <div className="transaction-type">{transaction.type}</div>
            <div className="transaction-from">{formatAddress(transaction.from)}</div>
            <div className="transaction-to">{formatAddress(transaction.to)}</div>
            <div className="transaction-amount">{transaction.amount}</div>
            <div className="transaction-currency">{transaction.currency}</div>
            <div className="transaction-status">{transaction.status}</div>
            <div className="transaction-blockchainTxHash">{transaction.blockchainTxHash}</div>
          </div>
        )) : (
          <div className="placeholder">
            <p>No transactions found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;


