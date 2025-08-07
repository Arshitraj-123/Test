import React from 'react';
import { User } from 'lucide-react';
import './UserCard.css';

const UserCard = ({ user, index }) => {
  return (
    <div
      className="user-card"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* User Avatar */}
      <div className="avatar-container">
        <div className="avatar">
          <User className="avatar-icon" />
        </div>
        <div className="status-indicator"></div>
      </div>

      {/* User Info */}
      <div className="user-info">
        <h3 className="user-name">{user.name}</h3>
        <p className="username">@{user.username.toLowerCase()}</p>
        <div className="user-details">
          <div className="detail-item">
            <p className="detail-content">
              <span className="detail-label email-label">Email:</span><br />
              {user.email}
            </p>
          </div>
          <div className="detail-item">
            <p className="detail-content">
              <span className="detail-label phone-label">Phone:</span><br />
              {user.phone}
            </p>
          </div>
          <div className="detail-item">
            <p className="detail-content">
              <span className="detail-label website-label">Website:</span><br />
              {user.website}
            </p>
          </div>
        </div>
      </div>

      <div className="hover-overlay"></div>
    </div>
  );
};

export default UserCard;
