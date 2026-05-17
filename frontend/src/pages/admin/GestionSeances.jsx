import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/layout/Layout';

const GestionSeances = () => {
  const [seances, setSeances] = useState([]);
  const [form, setForm] = useState({ titre: '', date_seance: '', description: '' });
  const [msg, setMsg] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { axios.get('/api/seances').then(r => setSeances(r.data)); }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/seances', form);
      setSeances([data, ...seances]);
      setForm({ titre: '', date_seance: '', description: '' });
      setShowForm(false);
      setMsg('Séance créée avec succès.'); setTimeout(() => setMsg(''), 3000);
    } catch { setMsg('Erreur lors de la création.'); }
  };

  const today = new Date();

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
              GESTION <span style={{ color: 'var(--gold)' }}>SÉANCES</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
              Programme · Tous les mercredis
            </p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className={showForm ? 'btn-ghost' : 'btn-gold'}>
            {showForm ? 'Annuler' : '+ Nouvelle séance'}
          </button>
        </div>

        {msg && <div className="alert-success" style={{ marginBottom: '1.5rem' }}>{msg}</div>}

        {showForm && (
          <div className="ec-card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.25rem' }}>
              Nouvelle séance
            </h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="ec-label">Titre <span style={{ color: 'var(--gold)' }}>*</span></label>
                  <input className="ec-input" value={form.titre} onChange={e => setForm({ ...form, titre: e.target.value })} required placeholder="Ex: Séance leadership #1" />
                </div>
                <div>
                  <label className="ec-label">Date <span style={{ color: 'var(--gold)' }}>*</span></label>
                  <input className="ec-input" type="date" value={form.date_seance} onChange={e => setForm({ ...form, date_seance: e.target.value })} required />
                </div>
              </div>
              <div>
                <label className="ec-label">Description</label>
                <textarea className="ec-input" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Thème, objectifs de la séance..." />
              </div>
              <div>
                <button type="submit" className="btn-gold">Créer la séance</button>
              </div>
            </form>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {seances.map((s, i) => {
            const aVenir = new Date(s.date_seance) >= today;
            return (
              <div key={s.id} className="ec-card" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: '1rem',
                animation: `fadeUp 0.4s ease ${i * 0.05}s both`,
              }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <p style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
                    {s.titre}
                  </p>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(s.date_seance).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                  {s.description && <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', opacity: 0.7 }}>{s.description}</p>}
                </div>
                <span className={`badge ${aVenir ? 'badge-green' : 'badge-muted'}`}>
                  {aVenir ? 'À venir' : 'Passée'}
                </span>
              </div>
            );
          })}
          {seances.length === 0 && (
            <div className="ec-card" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>Aucune séance. Créez-en une ci-dessus.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default GestionSeances;
