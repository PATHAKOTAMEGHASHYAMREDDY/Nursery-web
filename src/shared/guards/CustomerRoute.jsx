import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Loader';

const CustomerRoute = ({ children }) => {
  const { isAuthenticated, isCustomer, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullScreen text="Loading..." />;
  }

  if (!isAuthenticated) {
    // Remember the page, so login can bring the customer back to it
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isCustomer) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default CustomerRoute;
