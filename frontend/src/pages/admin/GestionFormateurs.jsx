import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/layout/Layout';

const GestionFormateurs = () => {
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', mot_de_passe: '' });
  const [formateurs, setFormateurs] = useState([]);
  const [msg, setMsg] = useState('');
  const [erreur, setErreur] = useState('');

  const charger = () => axios.get('/api/admin/formateurs').then(r => setFormateurs(r.data));

  useEffect(() => { charger(); }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    setErreur(''); setMsg('');
    try {
      await axios.post('/api/admin/formateurs', form);
      setMsg(`Compte formateur créé pour ${form.prenom} ${form.nom}.`);
      setForm({ nom: '', prenom: '', email: '', mot_de_passe: '' });
      charger();
    } catch (err) { setErreur(err.response?.data?.message || 'Erreur.'); }
  };

  return (
    <Layout>
      <div className="anim-fade-up">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', letterSpacing: '0.06em', color: 'var(--text-primary)', lineHeight: 1 }}>
            GESTION <span style={{ color: 'var(--gold)' }}>FORMATEURS</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem', fontFamily: 'var(--font-ui)' }}>
            {formateurs.length} formateur{formateurs.length > 1 ? 's' : ''} actif{formateurs.length > 1 ? 's' : ''}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
          {/* Formulaire création */}
          <div className="ec-card">
            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.5rem' }}>
              Nouveau formateur
            </h3>

            {msg && <div className="alert-success" style={{ marginBottom: '1.25rem' }}>{msg}</div>}
            {erreur && <div className="alert-error" style={{ marginBottom: '1.25rem' }}>{erreur}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div><label className="ec-label">Prénom *</label>
                  <input className="ec-input" value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required /></div>
                <div><label className="ec-label">Nom *</label>
                  <input className="ec-input" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required /></div>
              </div>
              <div><label className="ec-label">Email *</label>
                <input className="ec-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="formateur@email.com" /></div>
              <div><label className="ec-label">Mot de passe *</label>
                <input className="ec-input" type="password" value={form.mot_de_passe} onChange={e => setForm({ ...form, mot_de_passe: e.target.value })} required placeholder="••••••••" /></div>
              <button type="submit" className="btn-gold" style={{ marginTop: '0.25rem', width: '100%', padding: '12px' }}>
                Créer le compte formateur
              </button>
            </form>
          </div>

          {/* Liste formateurs */}
          <div className="ec-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)' }}>
                Formateurs existants
              </h3>
            </div>
            {formateurs.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.85rem' }}>Aucun formateur créé.</p>
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="formateurs-table-wrap">
                  <table className="ec-table">
                    <thead>
                      <tr>
                        <th>Formateur</th>
                        <th>Email</th>
                        <th>Membres</th>
                        <th>Depuis</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formateurs.map(f => (
                        <tr key={f.id}>
                          <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{f.prenom} {f.nom}</td>
                          <td>{f.email}</td>
                          <td>
                            <span className="badge badge-gold">{f.nb_membres} membre{f.nb_membres > 1 ? 's' : ''}</span>
                          </td>
                          <td>{new Date(f.cree_le).toLocaleDateString('fr-FR')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Mobile cards */}
                <div className="formateurs-cards-wrap">
                  {formateurs.map(f => (
                    <div key={f.id} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontFamily: 'var(--font-ui)', fontSize: '0.9rem' }}>{f.prenom} {f.nom}</span>
                        <span className="badge badge-gold" style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>{f.nb_membres} membre{f.nb_membres > 1 ? 's' : ''}</span>
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.8rem', wordBreak: 'break-all' }}>{f.email}</span>
                      <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)', fontSize: '0.75rem' }}>Depuis le {new Date(f.cree_le).toLocaleDateString('fr-FR')}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GestionFormateurs;
