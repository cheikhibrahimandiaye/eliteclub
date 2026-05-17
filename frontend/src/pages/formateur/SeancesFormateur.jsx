import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';

const SeancesFormateur = () => {
  const [seances, setSeances] = useState([]);
  const [active, setActive] = useState(null);
  const [fiches, setFiches] = useState([]);
  const navigate = useNavigate();

  useEffect(() => { axios.get('/api/seances').then(r => setSeances(r.data)); }, []);

  const ouvrirSeance = async seance => {
    setActive(seance);
    const { data } = await axios.get(`/api/seances/${seance.id}/fiches`);
    setFiches(data);
  };

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
            SUIVI <span style={{ color: 'var(--gold)' }}>SÉANCES</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
            Fiches membres et formateur par séance
          </p>
        </div>

        <div data-seances-grid style={{ display: 'grid', gridTemplateColumns: 'clamp(180px,28%,260px) 1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Liste séances */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {seances.map(s => (
              <button key={s.id} onClick={() => ouvrirSeance(s)} style={{
                background: active?.id === s.id ? 'var(--bg-card2)' : 'var(--bg-card)',
                border: `1px solid ${active?.id === s.id ? 'var(--gold)' : 'var(--border)'}`,
                borderRadius: '10px', padding: '1rem', textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s', width: '100%',
              }}>
                <p style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '0.85rem', color: active?.id === s.id ? 'var(--gold)' : 'var(--text-primary)', marginBottom: '4px' }}>{s.titre}</p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {new Date(s.date_seance).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })}
                </p>
              </button>
            ))}
            {seances.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Aucune séance.</p>}
          </div>

          {/* Fiches */}
          {active ? (
            <div className="ec-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', background: 'var(--bg-card2)' }}>
                <h2 style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{active.titre}</h2>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {new Date(active.date_seance).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="ec-table">
                  <thead>
                    <tr>
                      <th>Membre</th>
                      <th>Fiche membre</th>
                      <th>Fiche formateur</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {fiches.map(f => (
                      <tr key={f.id}>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{f.prenom} {f.nom}</td>
                        <td><span className={`badge ${f.ce_que_jai_appris ? 'badge-green' : 'badge-muted'}`}>{f.ce_que_jai_appris ? '✓ Soumise' : '◦ Manquante'}</span></td>
                        <td><span className={`badge ${f.observations ? 'badge-green' : 'badge-muted'}`}>{f.observations ? '✓ Soumise' : '◦ Manquante'}</span></td>
                        <td>
                          <button className="btn-outline" style={{ padding: '5px 12px', fontSize: '0.72rem' }}
                            onClick={() => navigate(`/formateur/membres/${f.id}`)}>
                            Dossier
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {fiches.length === 0 && <p style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center', fontFamily: 'var(--font-body)' }}>Aucun membre enregistré.</p>}
              </div>
            </div>
          ) : (
            <div className="ec-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
              <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.85rem' }}>← Sélectionnez une séance</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default SeancesFormateur;
