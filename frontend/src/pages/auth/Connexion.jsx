import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const Connexion = () => {
  const [form, setForm] = useState({ email: '', mot_de_passe: '' });
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);
  const { connexion } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setErreur(''); setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/connexion', form);
      connexion(data.token, data.utilisateur);
      const r = { membre: '/membre/profil', formateur: '/formateur/membres', admin: '/admin/dashboard' };
      navigate(r[data.utilisateur.role] || '/');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Identifiants incorrects.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-deep)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* BG glows */}
      <div style={{ position: 'absolute', top: '-20%', left: '-15%', width: '700px', height: '700px', background: 'radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 65%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(13,27,62,0.5) 0%, transparent 65%)', pointerEvents: 'none' }} />

      {/* Conteneur centré */}
      <div style={{
        width: '100%',
        maxWidth: '460px',
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem',
      }} className="anim-fade-up">

        {/* Logo + tagline */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <img
            src="/logo.png"
            alt="Élite Club"
            style={{
              width: 'clamp(180px, 45vw, 240px)',
              height: 'auto',
              filter: 'drop-shadow(0 0 30px rgba(201,168,76,0.3))',
            }}
          />
          <span style={{
            fontFamily: 'var(--font-ui)',
            fontSize: '0.68rem',
            letterSpacing: '0.35em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}>
            Penser · Oser · Diriger
          </span>
        </div>

        {/* Card */}
        <div className="ec-card" style={{ width: '100%', padding: '2rem 2.25rem' }}>
          <h2 style={{
            fontFamily: 'var(--font-ui)',
            fontSize: '0.82rem',
            fontWeight: 700,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginBottom: '1.75rem',
            textAlign: 'center',
          }}>
            Connexion
          </h2>

          {erreur && <div className="alert-error" style={{ marginBottom: '1.25rem' }}>{erreur}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="ec-label">Email</label>
              <input className="ec-input" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="votre@email.com" />
            </div>
            <div>
              <label className="ec-label">Mot de passe</label>
              <input className="ec-input" name="mot_de_passe" type="password" value={form.mot_de_passe} onChange={handleChange} required placeholder="••••••••" />
            </div>
            <button type="submit" className="btn-gold" disabled={loading} style={{ marginTop: '0.5rem', width: '100%', padding: '14px', fontSize: '0.9rem' }}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p style={{ marginTop: '1.5rem', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Pas encore membre ?{' '}
            <Link to="/inscription" style={{ color: 'var(--gold)', textDecoration: 'none', fontWeight: 600 }}>
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Connexion;
