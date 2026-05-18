import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const Field = ({ name, label, type = 'text', required, value, onChange, placeholder }) => (
  <div>
    <label className="ec-label">{label}{required && <span style={{ color: 'var(--gold)' }}> *</span>}</label>
    <input className="ec-input" name={name} type={type} value={value} onChange={onChange} required={required} placeholder={placeholder} />
  </div>
);

const Inscription = () => {
  const [form, setForm] = useState({ email: '', mot_de_passe: '', nom: '', prenom: '', age: '', classe: '', departement: '', telephone: '', objectifs: '' });
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);
  const { connexion } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setErreur(''); setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/inscription', form);
      connexion(data.token, data.utilisateur);
      navigate('/membre/auto-evaluation');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de l\'inscription.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-deep)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1.5rem', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: '-20%', right: '-15%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(201,168,76,0.05) 0%, transparent 65%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '520px', position: 'relative', zIndex: 1 }} className="anim-fade-up">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img
            src="/logo.png"
            alt="Élite Club"
            style={{
              width: 'clamp(120px, 35vw, 180px)',
              height: 'auto',
              display: 'block',
              margin: '0 auto 0.75rem',
              filter: 'drop-shadow(0 0 20px rgba(201,168,76,0.2))',
            }}
          />
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Créer mon compte membre
          </div>
        </div>

        <div className="ec-card" style={{ padding: '2rem' }}>
          {erreur && <div className="alert-error" style={{ marginBottom: '1.25rem' }}>{erreur}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Identité */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Field name="prenom" label="Prénom" required value={form.prenom} onChange={handleChange} />
              <Field name="nom" label="Nom" required value={form.nom} onChange={handleChange} />
            </div>
            <Field name="email" label="Email" type="email" required value={form.email} onChange={handleChange} placeholder="votre@email.com" />
            <Field name="mot_de_passe" label="Mot de passe" type="password" required value={form.mot_de_passe} onChange={handleChange} placeholder="••••••••" />

            {/* Séparateur */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Informations complémentaires
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <Field name="age" label="Âge" type="number" value={form.age} onChange={handleChange} />
                <Field name="telephone" label="Téléphone" type="tel" value={form.telephone} onChange={handleChange} />
              </div>
              <Field name="classe" label="Classe / Niveau" value={form.classe} onChange={handleChange} />
              <Field name="departement" label="Département / Filière" value={form.departement} onChange={handleChange} />
              <div>
                <label className="ec-label">Objectifs personnels</label>
                <textarea className="ec-input" name="objectifs" value={form.objectifs} onChange={handleChange} rows={2} placeholder="Ce que vous souhaitez accomplir..." />
              </div>
            </div>

            <button type="submit" className="btn-gold" disabled={loading} style={{ width: '100%', padding: '13px', marginTop: '0.25rem' }}>
              {loading ? 'Inscription...' : 'Créer mon compte'}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Déjà membre ?{' '}
            <Link to="/connexion" style={{ color: 'var(--gold)', textDecoration: 'none', fontWeight: 600 }}>
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inscription;
