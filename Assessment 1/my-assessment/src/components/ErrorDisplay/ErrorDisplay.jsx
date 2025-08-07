import React from 'react';
import { AlertCircle } from 'lucide-react';
import './ErrorDisplay.css';

const ErrorDisplay = ({ error, onRetry }) => {
  return (
    <div className="error-container">
      <div className="error-card">
        <AlertCircle className="error-icon" />
        <h2 className="error-title">Oops! Something went wrong</h2>
        <p className="error-text">{error}</p>
        <button onClick={onRetry} className="retry-button">
          Try Again
        </button>
      </div>
    </div>
  );
};

export default ErrorDisplay;
