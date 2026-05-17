import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RouteProtegee from './components/layout/RouteProtegee';

import Connexion from './pages/auth/Connexion';
import Inscription from './pages/auth/Inscription';

import Profil from './pages/membre/Profil';
import AutoEvaluation from './pages/membre/AutoEvaluation';
import Seances from './pages/membre/Seances';
import MesSuggestions from './pages/membre/MesSuggestions';
import EvaluationFinale from './pages/membre/EvaluationFinale';

import Membres from './pages/formateur/Membres';
import DossierMembre from './pages/formateur/DossierMembre';
import SeancesFormateur from './pages/formateur/SeancesFormateur';

import Dashboard from './pages/admin/Dashboard';
import GestionMembres from './pages/admin/GestionMembres';
import GestionSeances from './pages/admin/GestionSeances';
import GestionFormateurs from './pages/admin/GestionFormateurs';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />

          {/* Routes membre */}
          <Route path="/membre/profil" element={<RouteProtegee roles={['membre']}><Profil /></RouteProtegee>} />
          <Route path="/membre/auto-evaluation" element={<RouteProtegee roles={['membre']}><AutoEvaluation /></RouteProtegee>} />
          <Route path="/membre/seances" element={<RouteProtegee roles={['membre']}><Seances /></RouteProtegee>} />
          <Route path="/membre/suggestions" element={<RouteProtegee roles={['membre']}><MesSuggestions /></RouteProtegee>} />
          <Route path="/membre/evaluation-finale" element={<RouteProtegee roles={['membre']}><EvaluationFinale /></RouteProtegee>} />

          {/* Routes formateur */}
          <Route path="/formateur/membres" element={<RouteProtegee roles={['formateur', 'admin']}><Membres /></RouteProtegee>} />
          <Route path="/formateur/membres/:id" element={<RouteProtegee roles={['formateur', 'admin']}><DossierMembre /></RouteProtegee>} />
          <Route path="/formateur/seances" element={<RouteProtegee roles={['formateur', 'admin']}><SeancesFormateur /></RouteProtegee>} />

          {/* Routes admin */}
          <Route path="/admin/dashboard" element={<RouteProtegee roles={['admin']}><Dashboard /></RouteProtegee>} />
          <Route path="/admin/membres" element={<RouteProtegee roles={['admin']}><GestionMembres /></RouteProtegee>} />
          <Route path="/admin/membres/:id" element={<RouteProtegee roles={['admin', 'formateur']}><DossierMembre /></RouteProtegee>} />
          <Route path="/admin/seances" element={<RouteProtegee roles={['admin']}><GestionSeances /></RouteProtegee>} />
          <Route path="/admin/formateurs" element={<RouteProtegee roles={['admin']}><GestionFormateurs /></RouteProtegee>} />

          <Route path="/" element={<Navigate to="/connexion" replace />} />
          <Route path="*" element={<Navigate to="/connexion" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
