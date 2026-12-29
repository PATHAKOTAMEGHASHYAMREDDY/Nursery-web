import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Loader';

const VendorRoute = ({ children }) => {
  const { isAuthenticated, isVendor, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullScreen text="Loading..." />;
  }

  if (!isAuthenticated || !isVendor) {
    // Remember the page, so login can bring the vendor back to it
    return <Navigate to="/vendor/login" replace state={{ from: location }} />;
  }

  return children;
};

export default VendorRoute;
