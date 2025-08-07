import React from 'react';
import { Users } from 'lucide-react';
import { useUsers } from './hooks/useUsers';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';
import ErrorDisplay from './components/ErrorDisplay/ErrorDisplay';
import UserGrid from './components/UserGrid/UserGrid';
import './App.css';

const App = () => {
  const { users, loading, error, retry } = useUsers();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorDisplay error={error} onRetry={retry} />;
  }

  return (
    <div className="app-container">
      {/* Header */}
      <div className="header">
        <div className="header-icon">
          <Users className="users-icon" />
        </div>
        <h1 className="main-title">User Directory</h1>
        <p className="subtitle">
          Discover our amazing community of {users.length} users from around the world
        </p>
      </div>

      {/* User Grid */}
      <UserGrid users={users} />

      {/* Footer */}
      <div className="footer">
        <p className="footer-text">
          Powered by <span className="footer-highlight">JSONPlaceholder API</span>
        </p>
      </div>
    </div>
  );
};

export default App;
