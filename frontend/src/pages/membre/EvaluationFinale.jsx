import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/layout/Layout';

const CRITERES = [
  ['note_confiance', 'Confiance'],
  ['note_clarte', 'Clarté'],
  ['note_presence', 'Présence'],
  ['note_stress', 'Gestion du stress'],
  ['note_leadership', 'Leadership'],
];

const NoteBar = ({ val, max = 10 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
    <div style={{ flex: 1, height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${(val / max) * 100}%`, background: 'linear-gradient(90deg, var(--gold), var(--gold-light))', borderRadius: '99px', transition: 'width 0.8s ease' }} />
    </div>
    <span style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--gold)', minWidth: '40px', textAlign: 'right' }}>
      {val}/10
    </span>
  </div>
);

const EvaluationFinale = () => {
  const [eval_, setEval] = useState(null);
  const [form, setForm] = useState({ note_confiance: 5, note_clarte: 5, note_presence: 5, note_stress: 5, note_leadership: 5, commentaire: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    axios.get('/api/evaluations/ma-note').then(res => setEval(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/evaluations/ma-note', form);
      setEval(data); setMsg('Auto-évaluation finale soumise.');
    } catch (err) { setMsg(err.response?.data?.message || 'Erreur.'); }
  };

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
            ÉVALUATION <span style={{ color: 'var(--gold)' }}>FINALE</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
            Double évaluation · Club & Membre
          </p>
        </div>

        {msg && <div className="alert-success" style={{ marginBottom: '1.5rem' }}>{msg}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {/* Note du club */}
          <div className="ec-card">
            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.5rem' }}>
              Note du Club Élite
            </h3>
            {eval_?.note_club_confiance ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                {CRITERES.map(([key, label]) => {
                  const k = key.replace('note_', 'note_club_');
                  return (
                    <div key={key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{label}</span>
                      </div>
                      <NoteBar val={parseFloat(eval_[k]) || 0} />
                    </div>
                  );
                })}
                {eval_?.commentaire_club && (
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', borderTop: '1px solid var(--border)', paddingTop: '1rem', lineHeight: '1.6' }}>
                    "{eval_.commentaire_club}"
                  </p>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <div style={{ opacity: 0.2, fontSize: '2rem', marginBottom: '0.75rem' }}>◎</div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontFamily: 'var(--font-body)' }}>
                  L'évaluation du club n'est pas encore disponible.
                </p>
              </div>
            )}
          </div>

          {/* Auto-éval finale membre */}
          <div className="ec-card">
            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.5rem' }}>
              Mon auto-évaluation
            </h3>

            {eval_?.note_membre_confiance ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                {CRITERES.map(([key, label]) => {
                  const k = key.replace('note_', 'note_membre_');
                  return (
                    <div key={key}>
                      <div style={{ marginBottom: '6px' }}>
                        <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{label}</span>
                      </div>
                      <NoteBar val={parseFloat(eval_[k]) || 0} />
                    </div>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                {CRITERES.map(([key, label]) => (
                  <div key={key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <label style={{ fontFamily: 'var(--font-ui)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{label}</label>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--gold)' }}>{form[key]}/10</span>
                    </div>
                    <input type="range" min={0} max={10} step={0.5} value={form[key]}
                      onChange={e => setForm({ ...form, [key]: e.target.value })}
                      style={{ width: '100%' }} />
                  </div>
                ))}
                <div>
                  <label className="ec-label">Commentaire</label>
                  <textarea className="ec-input" rows={3} value={form.commentaire}
                    onChange={e => setForm({ ...form, commentaire: e.target.value })}
                    placeholder="Votre bilan personnel..." />
                </div>
                <button type="submit" className="btn-gold" style={{ width: '100%', padding: '12px' }}>
                  Soumettre mon évaluation
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default EvaluationFinale;
