import React from 'react';
import { Loader } from 'lucide-react';
import './LoadingSpinner.css';

const LoadingSpinner = () => {
  return (
    <div className="loading-container">
      <div className="loading-card">
        <div className="loading-spinner">
          <Loader className="spinner-icon" />
        </div>
        <h2 className="loading-title">Loading Users</h2>
        <p className="loading-text">Fetching data from the API...</p>
        <div className="progress-bar">
          <div className="progress-fill"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
