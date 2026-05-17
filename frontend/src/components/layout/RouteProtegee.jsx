import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RouteProtegee = ({ children, roles }) => {
  const { utilisateur, chargement } = useAuth();

  if (chargement) return <div className="flex items-center justify-center min-h-screen" style={{background:'#0d1b3e'}}><p className="text-white">Chargement...</p></div>;
  if (!utilisateur) return <Navigate to="/connexion" replace />;
  if (roles && !roles.includes(utilisateur.role)) return <Navigate to="/" replace />;

  return children;
};

export default RouteProtegee;
