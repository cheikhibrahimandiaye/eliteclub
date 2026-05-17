import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';

const GestionMembres = () => {
  const [membres, setMembres] = useState([]);
  const [formateurs, setFormateurs] = useState([]);
  const [recherche, setRecherche] = useState('');
  const navigate = useNavigate();

  const charger = () => {
    axios.get('/api/admin/membres').then(r => setMembres(r.data));
    axios.get('/api/admin/formateurs').then(r => setFormateurs(r.data));
  };

  useEffect(() => { charger(); }, []);

  const assignerFormateur = async (membreId, formateurId) => {
    await axios.put(`/api/admin/membres/${membreId}/formateur`, {
      formateur_id: formateurId || null,
    });
    charger();
  };

  const filtres = membres.filter(m =>
    `${m.prenom} ${m.nom} ${m.classe || ''} ${m.departement || ''}`.toLowerCase().includes(recherche.toLowerCase())
  );

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
              GESTION <span style={{ color: 'var(--gold)' }}>MEMBRES</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
              {membres.length} membre{membres.length > 1 ? 's' : ''} inscrits
            </p>
          </div>
          <input
            value={recherche} onChange={e => setRecherche(e.target.value)}
            placeholder="Rechercher un membre..."
            className="ec-input"
            style={{ width: 'min(280px, 100%)', padding: '9px 14px' }}
          />
        </div>

        <div className="ec-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="ec-table">
              <thead>
                <tr>
                  <th>Membre</th>
                  <th>Email</th>
                  <th>Classe</th>
                  <th>Auto-éval</th>
                  <th>Formateur assigné</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtres.map(m => (
                  <tr key={m.id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{m.prenom} {m.nom}</td>
                    <td>{m.email}</td>
                    <td>{m.classe || '—'}</td>
                    <td>
                      <span className={`badge ${m.auto_eval_complete ? 'badge-green' : 'badge-gold'}`}>
                        {m.auto_eval_complete ? '✓ Oui' : '◦ Non'}
                      </span>
                    </td>
                    <td>
                      <select
                        value={m.formateur_id || ''}
                        onChange={e => assignerFormateur(m.id, e.target.value)}
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid var(--border)',
                          borderRadius: '6px',
                          color: m.formateur_id ? 'var(--gold)' : 'var(--text-muted)',
                          fontFamily: 'var(--font-ui)',
                          fontSize: '0.78rem',
                          padding: '5px 10px',
                          cursor: 'pointer',
                          outline: 'none',
                        }}
                      >
                        <option value="">— Non assigné</option>
                        {formateurs.map(f => (
                          <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button className="btn-outline" style={{ padding: '5px 14px', fontSize: '0.75rem' }}
                        onClick={() => navigate(`/admin/membres/${m.id}`)}>
                        Dossier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtres.length === 0 && (
            <p style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center', fontFamily: 'var(--font-body)' }}>
              Aucun membre trouvé.
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default GestionMembres;
