import { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { AuthContext } from '../../context/AuthContext';

const SellerRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="skeleton h-8 w-48 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-4 h-40 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== 'seller' && !user.is_admin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default SellerRoute;
