import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/layout/Layout';

const Seances = () => {
  const [seances, setSeances] = useState([]);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ ce_que_jai_appris: '', difficultes: '', ressenti: '' });
  const [ficheExistante, setFicheExistante] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    axios.get('/api/seances').then(r => setSeances(r.data));
  }, []);

  const ouvrirSeance = async seance => {
    setActive(seance); setMsg('');
    try {
      const { data } = await axios.get(`/api/seances/${seance.id}/fiche-membre`);
      setFicheExistante(data);
      setForm({ ce_que_jai_appris: data.ce_que_jai_appris || '', difficultes: data.difficultes || '', ressenti: data.ressenti || '' });
    } catch {
      setFicheExistante(null);
      setForm({ ce_que_jai_appris: '', difficultes: '', ressenti: '' });
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.post(`/api/seances/${active.id}/fiche-membre`, form);
      setMsg('Fiche soumise avec succès.'); setFicheExistante(form);
    } catch { setMsg('Erreur lors de la soumission.'); }
  };

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
            MES <span style={{ color: 'var(--gold)' }}>SÉANCES</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
            Fiches post-séance · Tous les mercredis
          </p>
        </div>

        <div data-seances-grid style={{ display: 'grid', gridTemplateColumns: 'clamp(220px, 30%, 300px) 1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Liste séances */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {seances.length === 0 && (
              <div className="ec-card" style={{ textAlign: 'center', padding: '2rem' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Aucune séance planifiée.</p>
              </div>
            )}
            {seances.map(s => {
              const isActive = active?.id === s.id;
              return (
                <button key={s.id} onClick={() => ouvrirSeance(s)} style={{
                  background: isActive ? 'var(--bg-card2)' : 'var(--bg-card)',
                  border: `1px solid ${isActive ? 'var(--gold)' : 'var(--border)'}`,
                  borderRadius: '10px', padding: '1rem', textAlign: 'left', cursor: 'pointer',
                  transition: 'all 0.2s', width: '100%',
                }}>
                  <p style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '0.85rem', color: isActive ? 'var(--gold)' : 'var(--text-primary)', marginBottom: '4px' }}>
                    {s.titre}
                  </p>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(s.date_seance).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Fiche */}
          {active ? (
            <div className="ec-card">
              <div style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontFamily: 'var(--font-ui)', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{active.titre}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '4px', fontFamily: 'var(--font-body)' }}>
                  {new Date(active.date_seance).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>

              {msg && <div className="alert-success" style={{ marginBottom: '1.25rem' }}>{msg}</div>}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  ['ce_que_jai_appris', "Ce que j'ai appris", "Les points clés, nouvelles techniques..."],
                  ['difficultes', 'Difficultés rencontrées', "Ce qui a été compliqué..."],
                  ['ressenti', 'Ressenti / Impressions', "Votre état d'esprit, vos émotions..."],
                ].map(([name, label, placeholder]) => (
                  <div key={name}>
                    <label className="ec-label">{label}</label>
                    <textarea className="ec-input" rows={3}
                      value={form[name]}
                      onChange={e => setForm({ ...form, [name]: e.target.value })}
                      placeholder={placeholder} />
                  </div>
                ))}

                <button type="submit" className="btn-gold" style={{ width: '100%', padding: '12px' }}>
                  {ficheExistante ? 'Mettre à jour la fiche' : 'Soumettre ma fiche'}
                </button>
              </form>
            </div>
          ) : (
            <div className="ec-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
              <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)', fontSize: '0.85rem', textAlign: 'center' }}>
                ← Sélectionnez une séance<br/>pour remplir votre fiche
              </p>
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
};

export default Seances;
