import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/layout/Layout';

const Dashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get('/api/admin/dashboard').then(r => setStats(r.data));
  }, []);

  if (!stats) return (
    <Layout>
      <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.85rem' }}>Chargement...</p>
    </Layout>
  );

  const pct = stats.total_membres > 0
    ? Math.round((stats.auto_evals_completes / stats.total_membres) * 100)
    : 0;

  const rows = [
    { label: 'Membres inscrits', value: stats.total_membres, note: null },
    { label: 'Auto-évaluations', value: stats.auto_evals_completes, note: `${pct} % complétées` },
    { label: 'Séances tenues', value: stats.total_seances, note: null },
    { label: 'Évaluations finales', value: stats.membres_avec_eval_finale, note: `sur ${stats.total_membres} membres` },
  ];

  return (
    <Layout>
      <div className="anim-fade-up">

        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold)', opacity: 0.6, marginBottom: '0.5rem' }}>
            Administration
          </p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.9rem, 5vw, 2.6rem)', letterSpacing: '0.04em', color: 'var(--text-primary)', lineHeight: 1, fontWeight: 400 }}>
            Tableau de bord
          </h1>
        </div>

        {/* Stats — liste de lignes */}
        <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '2rem' }}>
          {rows.map(({ label, value, note }, i) => (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.1rem 0',
                borderTop: i === 0 ? '1px solid var(--border)' : 'none',
                borderBottom: '1px solid var(--border)',
                animation: `fadeUp 0.5s ease ${i * 0.07}s both`,
                gap: '1rem',
              }}
            >
              <div>
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.8rem', color: 'var(--text-secondary)', letterSpacing: '0.01em' }}>
                  {label}
                </span>
                {note && (
                  <span style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {note}
                  </span>
                )}
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--gold)', letterSpacing: '0.02em', lineHeight: 1, flexShrink: 0 }}>
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* Prochaine séance */}
        {stats.prochaine_seance ? (
          <div style={{
            animation: 'fadeUp 0.5s ease 0.28s both',
            borderTop: '2px solid var(--gold)',
            paddingTop: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.4rem',
          }}>
            <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--gold)', opacity: 0.7 }}>
              Prochaine séance
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <p style={{ fontFamily: 'var(--font-ui)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {stats.prochaine_seance.titre}
                </p>
                {stats.prochaine_seance.description && (
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                    {stats.prochaine_seance.description}
                  </p>
                )}
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', color: 'var(--gold)', opacity: 0.85, whiteSpace: 'nowrap', paddingTop: '2px' }}>
                {new Date(stats.prochaine_seance.date_seance).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </div>
          </div>
        ) : (
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            Aucune séance à venir.
          </p>
        )}

      </div>
    </Layout>
  );
};

export default Dashboard;
