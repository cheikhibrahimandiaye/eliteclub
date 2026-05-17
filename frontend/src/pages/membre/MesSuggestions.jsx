import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/layout/Layout';

const MesSuggestions = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/suggestions/mes-suggestions').then(r => setSuggestions(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
            MES <span style={{ color: 'var(--gold)' }}>SUGGESTIONS</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
            Recommandations personnalisées de votre formateur
          </p>
        </div>

        {loading && <p style={{ color: 'var(--text-muted)' }}>Chargement...</p>}

        {!loading && suggestions.length === 0 && (
          <div className="ec-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem', opacity: 0.3 }}>✉</div>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)', fontSize: '0.9rem' }}>
              Aucune suggestion pour le moment.
            </p>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.8rem', marginTop: '0.5rem', opacity: 0.6 }}>
              Votre formateur vous enverra des recommandations après les séances.
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {suggestions.map((s, i) => (
            <div key={s.id} className="ec-card" style={{
              borderLeft: '2px solid var(--gold)',
              borderRadius: '0 14px 14px 0',
              animation: `fadeUp 0.4s ease ${i * 0.08}s both`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: 'var(--gold-dim)', border: '1px solid var(--border-md)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-display)', fontSize: '0.9rem', color: 'var(--gold)',
                  }}>
                    {s.formateur_prenom?.[0]}{s.formateur_nom?.[0]}
                  </div>
                  <span style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                    {s.formateur_prenom} {s.formateur_nom}
                  </span>
                </div>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {new Date(s.cree_le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                {s.contenu}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default MesSuggestions;
