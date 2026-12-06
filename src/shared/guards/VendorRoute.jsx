import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Loader';

const VendorRoute = ({ children }) => {
  const { isAuthenticated, isVendor, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen text="Loading..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/vendor/login" replace />;
  }

  if (!isVendor) {
    return <Navigate to="/vendor/login" replace />;
  }

  return children;
};

export default VendorRoute;
