import React from 'react';
import UserCard from '../UserCard/UserCard';
import './UserGrid.css';

const UserGrid = ({ users }) => {
  return (
    <div className="users-grid">
      {users.map((user, index) => (
        <UserCard key={user.id} user={user} index={index} />
      ))}
    </div>
  );
};

export default UserGrid;
