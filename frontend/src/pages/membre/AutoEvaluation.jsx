import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';

const QUESTIONS = [
  { id: 'q1', label: 'Que ressentez-vous lorsque vous prenez la parole en public ?', type: 'checkbox',
    champs: [['q1_stress','Stress'],['q1_peur','Peur'],['q1_manque_confiance','Manque de confiance'],['q1_a_laise','À l\'aise'],['q1_motivation','Motivation']] },
  { id: 'q2', label: 'Quelles sont vos principales peurs ?', type: 'checkbox',
    champs: [['q2_oublier','Oublier'],['q2_etre_juge','Être jugé(e)'],['q2_begayer','Bégayer'],['q2_pas_compris','Ne pas être compris(e)']] },
  { id: 'q3_aise_public', label: 'Vous sentez-vous à l\'aise face à un public ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['parfois','Parfois']] },
  { id: 'q4_voix_tremble', label: 'Votre voix tremble-t-elle ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['parfois','Parfois']] },
  { id: 'q5_difficulte_stress', label: 'Avez-vous des difficultés à gérer votre stress ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['parfois','Parfois']] },
  { id: 'q6_blocage_principal', label: 'Votre principal blocage est :', type: 'radio', options: [['jugement','Peur du jugement'],['confiance','Manque de confiance'],['pratique','Manque de pratique'],['autre','Autre']] },
  { id: 'q7_public_bruyant', label: 'Face à un public bruyant, vous :', type: 'radio', options: [['silence','Demandez le silence'],['continue','Continuez'],['attend','Attendez']] },
  { id: 'q8_perdu_moyens', label: 'Avez-vous déjà perdu vos moyens ?', type: 'radio', options: [['oui','Oui'],['non','Non']] },
  { id: 'q9_apres_erreur', label: 'Après une erreur, vous :', type: 'radio', options: [['panique','Paniquez'],['continue','Continuez'],['arrete','Vous arrêtez']] },
  { id: 'q10_parler_groupe', label: 'Aimez-vous parler en groupe ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['un_peu','Un peu']] },
  { id: 'q11_preparation', label: 'Vous préparez-vous avant de parler ?', type: 'radio', options: [['beaucoup','Beaucoup'],['un_peu','Un peu'],['pas_du_tout','Pas du tout']] },
  { id: 'q12_face_questions', label: 'Face aux questions, vous :', type: 'radio', options: [['facilement','Répondez facilement'],['reflechit','Réfléchissez'],['peur','Avez peur']] },
  { id: 'q13_peur_jugement', label: 'Avez-vous peur du jugement ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['parfois','Parfois']] },
  { id: 'q14_aise_idees', label: 'Êtes-vous à l\'aise pour exprimer vos idées ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['parfois','Parfois']] },
  { id: 'q15_aime_debats', label: 'Aimez-vous les débats ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['un_peu','Un peu']] },
  { id: 'q16_leader', label: 'Vous considérez-vous comme leader ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['en_developpement','En développement']] },
  { id: 'q17_aise_diriger', label: 'Êtes-vous à l\'aise pour diriger ?', type: 'radio', options: [['oui','Oui'],['non','Non'],['parfois','Parfois']] },
  { id: 'q18_pourquoi_club', label: 'Pourquoi avez-vous rejoint le club ?', type: 'texte' },
  { id: 'q19_attentes', label: 'Qu\'attendez-vous du club ?', type: 'texte' },
  { id: 'q20_objectifs_personnels', label: 'Quels sont vos objectifs personnels ?', type: 'texte' },
];

const AutoEvaluation = () => {
  const [form, setForm] = useState({});
  const [dejaFait, setDejaFait] = useState(false);
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/membres/auto-evaluation').then(() => setDejaFait(true)).catch(() => {});
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setErreur('');
    try {
      await axios.post('/api/membres/auto-evaluation', form);
      navigate('/membre/seances');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la soumission.');
    } finally { setLoading(false); }
  };

  if (dejaFait) return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
        <div className="ec-card" style={{ maxWidth: '480px', width: '100%', textAlign: 'center', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✓</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', letterSpacing: '0.08em', color: 'var(--gold)' }}>DÉJÀ COMPLÉTÉE</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.75rem', fontFamily: 'var(--font-body)' }}>
            Vous avez déjà soumis votre auto-évaluation initiale.
          </p>
        </div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
            AUTO-<span style={{ color: 'var(--gold)' }}>ÉVALUATION</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
            20 questions · Diagnostic de départ
          </p>
        </div>

        {erreur && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{erreur}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {QUESTIONS.map((q, i) => (
            <div key={q.id} className="ec-card" style={{ padding: '1.25rem 1.5rem' }}>
              <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1rem', lineHeight: '1.5' }}>
                <span style={{ color: 'var(--gold)', fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginRight: '8px' }}>{i + 1}.</span>
                {q.label}
              </p>

              {q.type === 'checkbox' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {q.champs.map(([name, label]) => {
                    const checked = !!form[name];
                    return (
                      <label key={name} style={{
                        display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                        padding: '6px 14px', borderRadius: '99px',
                        border: `1px solid ${checked ? 'var(--gold)' : 'var(--border)'}`,
                        background: checked ? 'var(--gold-dim)' : 'transparent',
                        transition: 'all 0.2s',
                        fontFamily: 'var(--font-body)', fontSize: '0.82rem',
                        color: checked ? 'var(--gold-light)' : 'var(--text-secondary)',
                      }}>
                        <input type="checkbox" checked={checked}
                          onChange={e => setForm(f => ({ ...f, [name]: e.target.checked }))}
                          style={{ display: 'none' }} />
                        {checked && <span>✓</span>}
                        {label}
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === 'radio' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {q.options.map(([val, label]) => {
                    const selected = form[q.id] === val;
                    return (
                      <label key={val} style={{
                        display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                        padding: '6px 14px', borderRadius: '99px',
                        border: `1px solid ${selected ? 'var(--gold)' : 'var(--border)'}`,
                        background: selected ? 'var(--gold-dim)' : 'transparent',
                        transition: 'all 0.2s',
                        fontFamily: 'var(--font-body)', fontSize: '0.82rem',
                        color: selected ? 'var(--gold-light)' : 'var(--text-secondary)',
                      }}>
                        <input type="radio" name={q.id} value={val} checked={selected}
                          onChange={() => setForm(f => ({ ...f, [q.id]: val }))}
                          style={{ display: 'none' }} />
                        {selected && <span>✓</span>}
                        {label}
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === 'texte' && (
                <textarea className="ec-input" rows={2}
                  value={form[q.id] || ''}
                  onChange={e => setForm(f => ({ ...f, [q.id]: e.target.value }))}
                  placeholder="Votre réponse..." />
              )}
            </div>
          ))}

          <button type="submit" className="btn-gold" disabled={loading} style={{ padding: '14px', fontSize: '0.9rem', width: '100%' }}>
            {loading ? 'Envoi en cours...' : 'Soumettre mon auto-évaluation'}
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default AutoEvaluation;
