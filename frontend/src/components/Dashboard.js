import React, { useEffect } from 'react';

const Dashboard = () => {
  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role === 'seller') {
      window.location.href = '/seller-dashboard';
    } else if (role === 'buyer') {
      window.location.href = '/buyer-dashboard';
    } else {
      window.location.href = '/'; // no role = go to home
    }
  }, []);

  return <div>Redirecting...</div>;
};

export default Dashboard;
