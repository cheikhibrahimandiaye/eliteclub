import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../context/AuthContext';

const CRITERES = [['note_confiance','Confiance'],['note_clarte','Clarté'],['note_presence','Présence'],['note_stress','Gestion du stress'],['note_leadership','Leadership']];

const NoteBar = ({ val }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
    <div style={{ flex: 1, height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${(parseFloat(val)||0)/10*100}%`, background: 'linear-gradient(90deg,var(--gold),var(--gold-light))', borderRadius: '99px' }} />
    </div>
    <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', color: 'var(--gold)', minWidth: '36px', textAlign: 'right' }}>{val}/10</span>
  </div>
);

const DossierMembre = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const estAdmin = utilisateur?.role === 'admin';
  const [dossier, setDossier] = useState(null);
  const [seances, setSeances] = useState([]);
  const [seanceActive, setSeanceActive] = useState(null);
  const [ficheForm, setFicheForm] = useState({ observations: '', points_forts: '', axes_amelioration: '' });
  const [suggestion, setSuggestion] = useState('');
  const [evalForm, setEvalForm] = useState({ note_confiance: 5, note_clarte: 5, note_presence: 5, note_stress: 5, note_leadership: 5, commentaire: '' });
  const [msg, setMsg] = useState('');
  const [onglet, setOnglet] = useState('profil');

  const reload = () => axios.get(`/api/admin/membres/${id}`).then(r => setDossier(r.data));

  useEffect(() => { reload(); axios.get('/api/seances').then(r => setSeances(r.data)); }, [id]);

  const choisirSeance = (seanceId, fiches) => {
    setSeanceActive(seanceId);
    const fiche = fiches.find(f => f.seance_id === seanceId);
    setFicheForm({
      observations: fiche?.observations || '',
      points_forts: fiche?.points_forts || '',
      axes_amelioration: fiche?.axes_amelioration || '',
    });
  };

  const soumettreeFiche = async e => {
    e.preventDefault();
    try {
      await axios.post(`/api/seances/${seanceActive}/fiche-formateur/${id}`, ficheForm);
      setMsg('Fiche soumise.');
      reload();
    } catch { setMsg('Erreur lors de la soumission.'); }
  };
  const ajouterSuggestion = async e => {
    e.preventDefault();
    try { await axios.post(`/api/suggestions/${id}`, { contenu: suggestion }); setSuggestion(''); setMsg('Suggestion ajoutée.'); reload(); }
    catch { setMsg('Erreur.'); }
  };
  const soumettreEval = async e => {
    e.preventDefault();
    try { await axios.post(`/api/evaluations/${id}/club`, evalForm); setMsg('Évaluation soumise.'); reload(); }
    catch { setMsg('Erreur.'); }
  };

  if (!dossier) return <Layout><p style={{ color: 'var(--text-muted)' }}>Chargement...</p></Layout>;
  const { profil, auto_evaluation, fiches_seances, evaluation_finale, suggestions } = dossier;
  const onglets = ['profil', 'auto-éval', 'séances', 'suggestions', 'évaluation'];
  // L'admin voit les fiches en lecture seule mais ne soumet pas de fiche formateur

  return (
    <Layout>
      <div className="anim-fade-up">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <button className="btn-ghost" onClick={() => navigate(-1)} style={{ marginBottom: '0.75rem', paddingLeft: 0 }}>
            ← Retour
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--gold-dim)', border: '1px solid var(--border-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--gold)', flexShrink: 0 }}>
              {profil.prenom?.[0]}{profil.nom?.[0]}
            </div>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
                {profil.prenom.toUpperCase()} <span style={{ color: 'var(--gold)' }}>{profil.nom.toUpperCase()}</span>
              </h1>
              <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                {profil.classe || '—'} · {profil.departement || '—'}
              </p>
            </div>
          </div>
        </div>

        {msg && <div className="alert-success" style={{ marginBottom: '1.5rem' }}>{msg}</div>}

        {/* Tabs */}
        <div className="ec-tabs" style={{ marginBottom: '1.5rem' }}>
          {onglets.map(o => (
            <button key={o} className={`ec-tab${onglet === o ? ' active' : ''}`} onClick={() => setOnglet(o)}>
              {o}
            </button>
          ))}
        </div>

        {/* Profil */}
        {onglet === 'profil' && (
          <div className="ec-card" style={{ maxWidth: '600px' }}>
            {[['Email', profil.email], ['Téléphone', profil.telephone], ['Âge', profil.age], ['Classe', profil.classe], ['Département', profil.departement]].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{l}</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{v || '—'}</span>
              </div>
            ))}
            {profil.objectifs && (
              <div style={{ paddingTop: '1rem' }}>
                <span className="ec-label">Objectifs</span>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6', marginTop: '4px' }}>{profil.objectifs}</p>
              </div>
            )}
          </div>
        )}

        {/* Auto-éval */}
        {onglet === 'auto-éval' && (
          <div className="ec-card" style={{ maxWidth: '700px' }}>
            {auto_evaluation ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {[
                  ['Ressenti prise de parole', [['q1_stress','Stress'],['q1_peur','Peur'],['q1_manque_confiance','Manque confiance'],['q1_a_laise','À l\'aise'],['q1_motivation','Motivation']]],
                  ['Principales peurs', [['q2_oublier','Oublier'],['q2_etre_juge','Jugement'],['q2_begayer','Bégayer'],['q2_pas_compris','Incompréhension']]],
                ].map(([label, items]) => (
                  <div key={label}>
                    <span className="ec-label">{label}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                      {items.filter(([k]) => auto_evaluation[k]).map(([, l]) => (
                        <span key={l} className="badge badge-gold">{l}</span>
                      ))}
                      {items.every(([k]) => !auto_evaluation[k]) && <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>—</span>}
                    </div>
                  </div>
                ))}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                  {[['À l\'aise public', auto_evaluation.q3_aise_public], ['Voix tremble', auto_evaluation.q4_voix_tremble], ['Se perçoit leader', auto_evaluation.q16_leader]].map(([l, v]) => (
                    <div key={l}>
                      <span className="ec-label">{l}</span>
                      <p style={{ fontFamily: 'var(--font-body)', color: 'var(--text-primary)', textTransform: 'capitalize', marginTop: '4px' }}>{v || '—'}</p>
                    </div>
                  ))}
                </div>
                {auto_evaluation.q18_pourquoi_club && <div><span className="ec-label">Pourquoi le club</span><p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', marginTop: '4px', lineHeight: '1.6' }}>{auto_evaluation.q18_pourquoi_club}</p></div>}
                {auto_evaluation.q19_attentes && <div><span className="ec-label">Attentes</span><p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', marginTop: '4px', lineHeight: '1.6' }}>{auto_evaluation.q19_attentes}</p></div>}
              </div>
            ) : <p style={{ color: 'var(--text-muted)' }}>Auto-évaluation non encore complétée.</p>}
          </div>
        )}

        {/* Séances */}
        {onglet === 'séances' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'clamp(180px,28%,260px) 1fr', gap: '1.5rem', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="ec-label" style={{ marginBottom: '4px' }}>Sélectionner</span>
              {seances.map(s => {
                const fiche = fiches_seances.find(f => f.seance_id === s.id);
                const membreAsoumis = !!fiche?.ce_que_jai_appris;
                const formateurAsoumis = !!fiche?.observations;
                return (
                  <button key={s.id} onClick={() => choisirSeance(s.id, fiches_seances)} style={{
                    background: seanceActive === s.id ? 'var(--bg-card2)' : 'var(--bg-card)',
                    border: `1px solid ${seanceActive === s.id ? 'var(--gold)' : 'var(--border)'}`,
                    borderRadius: '8px', padding: '0.75rem', textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s',
                  }}>
                    <p style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: '0.8rem', color: seanceActive === s.id ? 'var(--gold)' : 'var(--text-primary)' }}>{s.titre}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>{new Date(s.date_seance).toLocaleDateString('fr-FR')}</p>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                      {membreAsoumis && <span style={{ fontSize: '0.62rem', color: 'var(--success)' }}>✓ Fiche membre</span>}
                      {formateurAsoumis && <span style={{ fontSize: '0.62rem', color: 'var(--gold)' }}>✓ Fiche formateur</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              {seanceActive ? (
                <div className="ec-card">
                  <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.25rem' }}>
                    {estAdmin ? 'Fiche membre soumise' : 'Fiche formateur'}
                  </h3>

                  {/* Admin : lecture seule des fiches membre */}
                  {estAdmin ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {(() => {
                        const f = fiches_seances.find(fs => fs.seance_id === seanceActive);
                        const aFicheMembre = f?.ce_que_jai_appris || f?.difficultes || f?.ressenti;
                        const aFicheFormateur = f?.observations || f?.points_forts || f?.axes_amelioration;
                        if (!f || (!aFicheMembre && !aFicheFormateur)) {
                          return <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Aucune fiche soumise pour cette séance.</p>;
                        }
                        return (
                          <>
                            {aFicheMembre && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <span className="ec-label">Fiche membre</span>
                                {[['Ce qu\'il a appris', f.ce_que_jai_appris], ['Difficultés', f.difficultes], ['Ressenti', f.ressenti]].map(([label, val]) => val ? (
                                  <div key={label}>
                                    <span className="ec-label" style={{ fontSize: '0.65rem' }}>{label}</span>
                                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.6' }}>{val}</p>
                                  </div>
                                ) : null)}
                              </div>
                            )}
                            {!aFicheMembre && (
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontStyle: 'italic' }}>Le membre n'a pas encore soumis sa fiche.</p>
                            )}
                            {aFicheFormateur && (
                              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <span className="ec-label">Fiche formateur</span>
                                {[['Observations', f.observations], ['Points forts', f.points_forts], ['Axes d\'amélioration', f.axes_amelioration]].map(([label, val]) => val ? (
                                  <div key={label}>
                                    <span className="ec-label" style={{ fontSize: '0.65rem' }}>{label}</span>
                                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.6' }}>{val}</p>
                                  </div>
                                ) : null)}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    /* Formateur : formulaire de saisie */
                    <form onSubmit={soumettreeFiche} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {[['observations','Observations','Ce que vous avez remarqué...'],['points_forts','Points forts','Les réussites du membre...'],['axes_amelioration','Axes d\'amélioration','Ce qui peut être amélioré...']].map(([name, label, placeholder]) => (
                        <div key={name}>
                          <label className="ec-label">{label}</label>
                          <textarea className="ec-input" rows={3} value={ficheForm[name]} onChange={e => setFicheForm({ ...ficheForm, [name]: e.target.value })} placeholder={placeholder} />
                        </div>
                      ))}
                      <button type="submit" className="btn-gold" style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>Soumettre la fiche</button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="ec-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '250px' }}>
                  <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.85rem' }}>← Sélectionnez une séance</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Suggestions */}
        {onglet === 'suggestions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {!estAdmin && (
              <div className="ec-card" style={{ maxWidth: '600px' }}>
                <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.25rem' }}>
                  Ajouter une suggestion
                </h3>
                <form onSubmit={ajouterSuggestion} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <textarea className="ec-input" rows={4} value={suggestion} onChange={e => setSuggestion(e.target.value)} placeholder="Exercice, conseil pratique, technique à travailler..." />
                  <button type="submit" className="btn-gold" style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>Envoyer</button>
                </form>
              </div>
            )}
            {suggestions.map((s, i) => (
              <div key={i} className="ec-card" style={{ borderLeft: '2px solid var(--gold)', borderRadius: '0 14px 14px 0', maxWidth: '600px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-primary)' }}>{s.formateur_prenom} {s.formateur_nom}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{new Date(s.cree_le).toLocaleDateString('fr-FR')}</span>
                </div>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{s.contenu}</p>
              </div>
            ))}
          </div>
        )}

        {/* Évaluation */}
        {onglet === 'évaluation' && (
          <div className="ec-card" style={{ maxWidth: '480px' }}>
            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.5rem' }}>
              Évaluation finale du Club
            </h3>
            {evaluation_finale?.note_club_confiance ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {CRITERES.map(([key, label]) => (
                  <div key={key}>
                    <span className="ec-label">{label}</span>
                    <NoteBar val={evaluation_finale[key.replace('note_','note_club_')]} />
                  </div>
                ))}
              </div>
            ) : estAdmin ? (
              <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.85rem' }}>
                Aucune évaluation soumise par le formateur.
              </p>
            ) : (
              <form onSubmit={soumettreEval} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {CRITERES.map(([key, label]) => (
                  <div key={key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <label style={{ fontFamily: 'var(--font-ui)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{label}</label>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--gold)' }}>{evalForm[key]}/10</span>
                    </div>
                    <input type="range" min={0} max={10} step={0.5} value={evalForm[key]} onChange={e => setEvalForm({ ...evalForm, [key]: e.target.value })} style={{ width: '100%' }} />
                  </div>
                ))}
                <div><label className="ec-label">Commentaire</label>
                  <textarea className="ec-input" rows={3} value={evalForm.commentaire} onChange={e => setEvalForm({ ...evalForm, commentaire: e.target.value })} placeholder="Bilan global du membre..." /></div>
                <button type="submit" className="btn-gold" style={{ width: '100%', padding: '12px' }}>Soumettre l'évaluation</button>
              </form>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default DossierMembre;
