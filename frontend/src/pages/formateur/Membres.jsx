import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';

const Membres = () => {
  const [membres, setMembres] = useState([]);
  const navigate = useNavigate();

  useEffect(() => { axios.get('/api/formateur/membres').then(r => setMembres(r.data)); }, []);

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
            LISTE DES <span style={{ color: 'var(--gold)' }}>MEMBRES</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
            {membres.length} membre{membres.length > 1 ? 's' : ''} · Vue formateur
          </p>
        </div>

        <div className="ec-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="ec-table">
              <thead>
                <tr>
                  <th>Membre</th>
                  <th>Classe</th>
                  <th>Département</th>
                  <th>Auto-éval</th>
                  <th>Fiches soumises</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {membres.map(m => (
                  <tr key={m.id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{m.prenom} {m.nom}</td>
                    <td>{m.classe || '—'}</td>
                    <td>{m.departement || '—'}</td>
                    <td>
                      <span className={`badge ${m.auto_eval_complete ? 'badge-green' : 'badge-gold'}`}>
                        {m.auto_eval_complete ? '✓' : '◦'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--gold)' }}>
                        {m.fiches_soumises}
                      </span>
                    </td>
                    <td>
                      <button className="btn-outline" style={{ padding: '5px 14px', fontSize: '0.75rem' }}
                        onClick={() => navigate(`/formateur/membres/${m.id}`)}>
                        Voir dossier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {membres.length === 0 && (
            <p style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center', fontFamily: 'var(--font-body)' }}>Aucun membre.</p>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Membres;
