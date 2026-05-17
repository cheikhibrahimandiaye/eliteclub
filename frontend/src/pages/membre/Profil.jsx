import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/layout/Layout';

const InfoRow = ({ label, value }) => (
  <div style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
    <div className="ec-label" style={{ marginBottom: '4px' }}>{label}</div>
    <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', color: 'var(--text-primary)' }}>{value || <span style={{ color: 'var(--text-muted)' }}>—</span>}</div>
  </div>
);

const Profil = () => {
  const [profil, setProfil] = useState(null);
  const [edition, setEdition] = useState(false);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    axios.get('/api/membres/profil').then(r => { setProfil(r.data); setForm(r.data); });
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const { data } = await axios.put('/api/membres/profil', form);
      setProfil(data); setEdition(false);
      setMsg('Profil mis à jour.'); setTimeout(() => setMsg(''), 3000);
    } catch { setMsg('Erreur.'); }
  };

  if (!profil) return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '40vh' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', letterSpacing: '0.1em', color: 'var(--gold)', opacity: 0.5 }}>
          CHARGEMENT...
        </div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="anim-fade-up">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
              MON <span style={{ color: 'var(--gold)' }}>PROFIL</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
              Informations personnelles et suivi
            </p>
          </div>
          <button
            onClick={() => setEdition(!edition)}
            className={edition ? 'btn-ghost' : 'btn-outline'}
          >
            {edition ? 'Annuler' : 'Modifier le profil'}
          </button>
        </div>

        {msg && <div className="alert-success" style={{ marginBottom: '1.5rem' }}>{msg}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {/* Infos principales */}
          <div className="ec-card">
            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1rem' }}>
              Identité
            </h3>

            {!edition ? (
              <div>
                <InfoRow label="Prénom" value={profil.prenom} />
                <InfoRow label="Nom" value={profil.nom} />
                <InfoRow label="Âge" value={profil.age} />
                <InfoRow label="Téléphone" value={profil.telephone} />
                <InfoRow label="Email" value={profil.email} />
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  {[['prenom','Prénom'],['nom','Nom']].map(([n,l]) => (
                    <div key={n}><label className="ec-label">{l}</label>
                    <input className="ec-input" name={n} value={form[n]||''} onChange={handleChange} /></div>
                  ))}
                </div>
                {[['age','Âge','number'],['telephone','Téléphone','tel']].map(([n,l,t]) => (
                  <div key={n}><label className="ec-label">{l}</label>
                  <input className="ec-input" name={n} type={t||'text'} value={form[n]||''} onChange={handleChange} /></div>
                ))}
                <button type="submit" className="btn-gold" style={{ marginTop: '0.5rem' }}>Enregistrer</button>
              </form>
            )}
          </div>

          {/* Formation */}
          <div className="ec-card">
            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1rem' }}>
              Formation
            </h3>

            {!edition ? (
              <div>
                <InfoRow label="Classe / Niveau" value={profil.classe} />
                <InfoRow label="Département" value={profil.departement} />
                <div style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
                  <div className="ec-label" style={{ marginBottom: '4px' }}>Objectifs personnels</div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    {profil.objectifs || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </div>
                </div>
                <div style={{ paddingTop: '1rem' }}>
                  <span className={`badge ${profil.auto_eval_complete ? 'badge-green' : 'badge-gold'}`}>
                    Auto-évaluation {profil.auto_eval_complete ? '✓ Complétée' : '◦ En attente'}
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[['classe','Classe / Niveau'],['departement','Département']].map(([n,l]) => (
                  <div key={n}><label className="ec-label">{l}</label>
                  <input className="ec-input" name={n} value={form[n]||''} onChange={handleChange} /></div>
                ))}
                <div><label className="ec-label">Objectifs personnels</label>
                <textarea className="ec-input" name="objectifs" rows={4} value={form.objectifs||''} onChange={handleChange} /></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profil;
