import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const liensPar = {
  membre: [
    { to: '/membre/profil', label: 'Profil' },
    { to: '/membre/auto-evaluation', label: 'Auto-éval' },
    { to: '/membre/seances', label: 'Séances' },
    { to: '/membre/suggestions', label: 'Suggestions' },
    { to: '/membre/evaluation-finale', label: 'Évaluation' },
  ],
  formateur: [
    { to: '/formateur/membres', label: 'Membres' },
    { to: '/formateur/seances', label: 'Séances' },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/membres', label: 'Membres' },
    { to: '/admin/seances', label: 'Séances' },
    { to: '/admin/formateurs', label: 'Formateurs' },
  ],
};

const Navbar = () => {
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const liens = utilisateur ? (liensPar[utilisateur.role] || []) : [];

  const handleDeconnexion = () => {
    deconnexion();
    navigate('/connexion');
    setOpen(false);
  };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(4,8,15,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(201,168,76,0.12)',
      padding: '0 1.5rem',
      height: '60px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      {/* Logo — redirige vers la page d'accueil selon le rôle */}
      <Link to={utilisateur ? (utilisateur.role === 'admin' ? '/admin/dashboard' : utilisateur.role === 'formateur' ? '/formateur/membres' : '/membre/profil') : '/connexion'} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
        <img
          src="/logo.png"
          alt="Élite Club"
          style={{ height: '36px', width: 'auto', filter: 'drop-shadow(0 0 8px rgba(201,168,76,0.3))' }}
        />
      </Link>

      {/* Desktop nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} className="desktop-nav">
        {liens.map(l => {
          const active = location.pathname === l.to;
          return (
            <Link key={l.to} to={l.to} style={{
              fontFamily: 'var(--font-ui)',
              fontSize: '0.78rem',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textDecoration: 'none',
              padding: '6px 14px',
              borderRadius: '6px',
              color: active ? 'var(--gold)' : 'var(--text-muted)',
              background: active ? 'var(--gold-dim)' : 'transparent',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { if (!active) e.target.style.color = 'var(--text-secondary)'; }}
            onMouseLeave={e => { if (!active) e.target.style.color = 'var(--text-muted)'; }}
            >
              {l.label}
            </Link>
          );
        })}
      </div>

      {/* User area */}
      {utilisateur && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }} className="user-info">
            <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {utilisateur.prenom || utilisateur.email?.split('@')[0]}
            </span>
            <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.6rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold)' }}>
              {utilisateur.role}
            </span>
          </div>
          <button onClick={handleDeconnexion} className="btn-outline" style={{ padding: '6px 14px', fontSize: '0.75rem' }}>
            Quitter
          </button>
        </div>
      )}

      {/* Mobile hamburger */}
      <button onClick={() => setOpen(!open)} className="mobile-menu-btn" style={{
        display: 'none', background: 'none', border: 'none',
        color: 'var(--gold)', cursor: 'pointer', padding: '4px',
      }}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          {open
            ? <><line x1="4" y1="4" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <line x1="18" y1="4" x2="4" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>
            : <><line x1="3" y1="6" x2="19" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <line x1="3" y1="11" x2="19" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <line x1="3" y1="16" x2="19" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>}
        </svg>
      </button>

      {/* Mobile menu */}
      {open && (
        <div style={{
          position: 'fixed', top: '60px', left: 0, right: 0,
          background: 'rgba(8,15,31,0.98)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border)',
          padding: '1rem 1.5rem',
          display: 'flex', flexDirection: 'column', gap: '4px',
          zIndex: 99,
        }}>
          {liens.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} style={{
              fontFamily: 'var(--font-ui)', fontSize: '0.9rem', fontWeight: 600,
              textDecoration: 'none', padding: '10px 12px', borderRadius: '8px',
              color: location.pathname === l.to ? 'var(--gold)' : 'var(--text-secondary)',
              background: location.pathname === l.to ? 'var(--gold-dim)' : 'transparent',
            }}>
              {l.label}
            </Link>
          ))}
          <button onClick={handleDeconnexion} className="btn-outline" style={{ marginTop: '0.5rem', width: '100%' }}>
            Déconnexion
          </button>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .user-info { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
